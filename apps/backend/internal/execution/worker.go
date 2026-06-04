package execution

import (
	"context"
	"encoding/json"
	"fmt"
	"naturalflow/internal/db"
	"naturalflow/internal/execution/processors"
	"os"
	"time"

	"github.com/google/uuid"
)

type StepLog struct {
	NodeID     string    `json:"node_id"`
	NodeType   string    `json:"node_type"`
	NodeName   string    `json:"node_name"`
	Status     string    `json:"status"` // "running", "success", "failed", "denied"
	Output     string    `json:"output,omitempty"`
	Error      string    `json:"error,omitempty"`
	StartedAt  time.Time `json:"started_at"`
	FinishedAt time.Time `json:"finished_at"`
}

// StartWorker starts the background worker to process workflows from the queue.
func (q *Queue) StartWorker() {
	ctx := context.Background()
	for {
		// Blocking pop from the Redis queue
		result, err := q.client.BLPop(ctx, 0, "workflows").Result()
		if err != nil {
			fmt.Printf("Error popping from queue: %v\n", err)
			continue
		}

		var workflowData struct {
			RunID       uuid.UUID           `json:"run_id"`
			Workflow    db.Workflow         `json:"workflow"`
			Nodes       []db.Node           `json:"nodes"`
			Connections map[string][]string `json:"connections"` // Key: Source FrontendID, Value: Slice of Target FrontendIDs
		}
		if err := json.Unmarshal([]byte(result[1]), &workflowData); err != nil {
			fmt.Printf("Error unmarshaling workflow data: %v\n", err)
			continue
		}

		fmt.Printf("Executing workflow: %s with %d nodes, RunID: %s\n", workflowData.Workflow.Name, len(workflowData.Nodes), workflowData.RunID.String())

		// Update run status to running
		q.db.Model(&db.Run{}).Where("id = ?", workflowData.RunID).Update("status", "running")

		// --- REFACTORED LOGIC ---
		nodeMap := make(map[string]*db.Node)
		var triggerNode *db.Node
		for i := range workflowData.Nodes {
			node := &workflowData.Nodes[i]
			nodeMap[node.FrontendID] = node
			if node.Type == "trigger" || node.Type == "activationtrigger" {
				triggerNode = node
			}
		}

		if triggerNode == nil {
			fmt.Println("No trigger node found in workflow")
			finishedAt := time.Now()
			q.db.Model(&db.Run{}).Where("id = ?", workflowData.RunID).Updates(map[string]interface{}{
				"status":      "failed",
				"finished_at": finishedAt,
			})
			continue
		}

		// Create a reverse mapping to easily find parent nodes.
		// Key: Target FrontendID, Value: Slice of Source FrontendIDs
		reverseConnections := make(map[string][]string)
		for sourceID, targetIDs := range workflowData.Connections {
			for _, targetID := range targetIDs {
				reverseConnections[targetID] = append(reverseConnections[targetID], sourceID)
			}
		}

		// This map will hold the output of each executed node.
		// Keyed by the database UUID to ensure uniqueness.
		nodeOutputs := make(map[string]interface{})

		// Start execution from the trigger node
		q.executeNode(workflowData.RunID, workflowData.Workflow.Policy, triggerNode, nodeMap, nodeOutputs, workflowData.Connections, reverseConnections)

		// Update final run status
		status := "completed"
		for _, out := range nodeOutputs {
			if _, ok := out.(error); ok {
				status = "failed"
				break
			}
		}
		finishedAt := time.Now()
		q.db.Model(&db.Run{}).Where("id = ?", workflowData.RunID).Updates(map[string]interface{}{
			"status":      status,
			"finished_at": finishedAt,
		})
	}
}

// executeNode recursively executes a node and its downstream connections.
func (q *Queue) executeNode(
	runID uuid.UUID,
	policy string,
	node *db.Node,
	nodeMap map[string]*db.Node,
	nodeOutputs map[string]interface{},
	connections map[string][]string,
	reverseConnections map[string][]string,
) {
	fmt.Printf("Executing node: %s (Type: %s, DB_ID: %s)\n", node.FrontendID, node.Type, node.ID.String())

	// Check if this node has already been processed in this run to avoid cycles
	if _, exists := nodeOutputs[node.ID.String()]; exists {
		fmt.Printf("Node %s already processed, skipping.\n", node.FrontendID)
		return
	}

	stepLog := StepLog{
		NodeID:    node.FrontendID,
		NodeType:  node.Type,
		NodeName:  node.FrontendID,
		StartedAt: time.Now(),
		Status:    "running",
	}

	// AI Supervisor Authorization Check (only for database or ssh nodes, if policy is set)
	if (node.Type == "ssh" || node.Type == "database") && policy != "unsupervised" && os.Getenv("GEMINI_API_KEY") != "" {
		gemini := NewGeminiClient()
		fmt.Printf("AI Supervisor Agent inspecting script for node: %s under policy: %s\n", node.FrontendID, policy)

		approved, reason, err := gemini.AuthorizeScript(node.Type, node.Config, policy)
		if err != nil {
			fmt.Printf("AI Supervisor lookup error: %v\n", err)
			nodeOutputs[node.ID.String()] = err
			stepLog.FinishedAt = time.Now()
			stepLog.Status = "failed"
			stepLog.Error = "AI Supervisor check failed: " + err.Error()
			q.appendStepLog(runID, stepLog)
			return
		}

		if !approved {
			fmt.Printf("AI Supervisor DENIED execution: %s\n", reason)
			errDenied := fmt.Errorf("AI Supervisor Policy Violation: %s", reason)
			nodeOutputs[node.ID.String()] = errDenied
			stepLog.FinishedAt = time.Now()
			stepLog.Status = "denied"
			stepLog.Error = errDenied.Error()
			q.appendStepLog(runID, stepLog)
			return
		}
		fmt.Println("AI Supervisor APPROVED execution")
	}

	// --- Input Gathering Logic ---
	var gatheredInputs []interface{}
	parentFrontendIDs := reverseConnections[node.FrontendID]
	for _, parentFrontendID := range parentFrontendIDs {
		parentNode, ok := nodeMap[parentFrontendID]
		if !ok {
			fmt.Printf("Error: Parent node with FrontendID '%s' not found.\n", parentFrontendID)
			continue
		}
		parentOutput, ok := nodeOutputs[parentNode.ID.String()]
		if ok {
			gatheredInputs = append(gatheredInputs, parentOutput)
		}
	}

	var inputForProcessor interface{}
	if len(gatheredInputs) == 1 {
		inputForProcessor = gatheredInputs[0]
	} else if len(gatheredInputs) > 1 {
		inputForProcessor = gatheredInputs
	}

	// Select the correct processor for the node type
	var p processors.Processor
	switch node.Type {
	case "trigger", "activationtrigger":
		p = &processors.ActivationTriggerProcessor{}
	case "aggregate":
		p = &processors.AggregateProcessor{}
	case "rssfeed", "rssfeedtrigger":
		p = &processors.RSSFeedProcessor{}
	case "email":
		p = &processors.EmailProcessor{}
	case "database":
		p = &processors.DatabaseProcessor{}
	case "ssh":
		p = &processors.SSHProcessor{}
	default:
		fmt.Printf("Unknown node type: %s\n", node.Type)
		err := fmt.Errorf("unknown node type: %s", node.Type)
		nodeOutputs[node.ID.String()] = err
		stepLog.FinishedAt = time.Now()
		stepLog.Status = "failed"
		stepLog.Error = err.Error()
		q.appendStepLog(runID, stepLog)
		return
	}

	var output interface{}
	var err error

	if p != nil {
		output, err = p.Process(node.Config, inputForProcessor)
		stepLog.FinishedAt = time.Now()
		if err != nil {
			fmt.Printf("Error processing node %s: %v\n", node.FrontendID, err)

			// AI Diagnostics
			diagMsg := ""
			if (node.Type == "ssh" || node.Type == "database") && policy != "unsupervised" && os.Getenv("GEMINI_API_KEY") != "" {
				gemini := NewGeminiClient()
				analysis, diagErr := gemini.AnalyzeFailureLogs(node.Type, node.Config, err.Error())
				if diagErr == nil {
					diagMsg = "\n\n=== AI DIAGNOSTIC RECOMMENDATION ===\n" + analysis
				}
			}

			nodeOutputs[node.ID.String()] = err
			stepLog.Status = "failed"
			stepLog.Error = err.Error() + diagMsg
			q.appendStepLog(runID, stepLog)
			return
		}
		fmt.Printf("Successfully processed node %s.\n", node.FrontendID)
	}

	// Store output and log success
	nodeOutputs[node.ID.String()] = output
	stepLog.FinishedAt = time.Now()
	stepLog.Status = "success"
	if outputBytes, errMarshal := json.Marshal(output); errMarshal == nil {
		stepLog.Output = string(outputBytes)
	} else {
		stepLog.Output = fmt.Sprintf("%+v", output)
	}
	q.appendStepLog(runID, stepLog)

	// Find and execute connected nodes (downstream)
	connectedNodeFrontendIDs := connections[node.FrontendID]
	if len(connectedNodeFrontendIDs) == 0 {
		fmt.Printf("Node %s is a terminal node.\n", node.FrontendID)
		return
	}

	fmt.Printf("Node %s has %d downstream connections.\n", node.FrontendID, len(connectedNodeFrontendIDs))
	for _, nextNodeFrontendID := range connectedNodeFrontendIDs {
		nextNode, ok := nodeMap[nextNodeFrontendID]
		if !ok {
			fmt.Printf("Error: Connected node with FrontendID '%s' not found in node map.\n", nextNodeFrontendID)
			continue
		}
		q.executeNode(runID, policy, nextNode, nodeMap, nodeOutputs, connections, reverseConnections)
	}
}

// appendStepLog records node run outputs and statuses to the database run log in real-time
func (q *Queue) appendStepLog(runID uuid.UUID, stepLog StepLog) {
	var run db.Run
	if err := q.db.First(&run, "id = ?", runID).Error; err != nil {
		fmt.Printf("Error fetching run for logging: %v\n", err)
		return
	}

	var currentLogs []StepLog
	if run.Logs != nil && *run.Logs != "" {
		if err := json.Unmarshal([]byte(*run.Logs), &currentLogs); err != nil {
			fmt.Printf("Error unmarshaling logs: %v\n", err)
		}
	}

	// Check if this step already has a log entry to update it (e.g. from "running" to "success")
	updated := false
	for i, existing := range currentLogs {
		if existing.NodeID == stepLog.NodeID {
			currentLogs[i] = stepLog
			updated = true
			break
		}
	}
	if !updated {
		currentLogs = append(currentLogs, stepLog)
	}

	updatedLogsBytes, err := json.Marshal(currentLogs)
	if err != nil {
		fmt.Printf("Error marshaling updated logs: %v\n", err)
		return
	}

	updatedLogsStr := string(updatedLogsBytes)
	q.db.Model(&run).Update("logs", &updatedLogsStr)
}
