package processors

import (
	"encoding/json"
	"time"
)

// ActivationTriggerProcessor handles the logic for the "Activation Trigger" node.
// This processor is responsible for initiating the workflow execution.
type ActivationTriggerProcessor struct{}

// ActivationTriggerConfig defines the potential configuration options for the node.
// While the current frontend has no config panel, this allows for future expansion.
type ActivationTriggerConfig struct {
	// Event could be "activation", "start", "update", or "manual_execution".
	Event string `json:"event"`
}

// ActivationTriggerOutput defines the structured data produced by this node.
// This output is passed as input to any connected nodes.
type ActivationTriggerOutput struct {
	TriggeredAt time.Time `json:"triggered_at"`
	EventType   string    `json:"event_type"`
	Message     string    `json:"message"`
}

// Process executes the Activation Trigger node's logic.
// For a trigger node, the 'input' parameter is typically nil.
// It generates an output detailing when and why the workflow was triggered.
func (p *ActivationTriggerProcessor) Process(config string, input interface{}) (interface{}, error) {
	var nodeConfig ActivationTriggerConfig
	// Unmarshal the configuration if it exists. It's safe if config is an empty string.
	if config != "" {
		// We ignore the error for now, as an empty or invalid config is not critical for this node.
		_ = json.Unmarshal([]byte(config), &nodeConfig)
	}

	// In the current system, workflows are started via the /execute API endpoint,
	// so we'll classify this as a "manual_execution" event.
	// This can be expanded later to handle other trigger events like "on_activation".
	eventType := "manual_execution"
	if nodeConfig.Event != "" {
		eventType = nodeConfig.Event
	}

	// Create the structured output.
	output := ActivationTriggerOutput{
		TriggeredAt: time.Now().UTC(),
		EventType:   eventType,
		Message:     "Workflow execution triggered.",
	}

	return output, nil
}
