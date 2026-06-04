package api

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"naturalflow/internal/db"
	"naturalflow/internal/execution"
	"net/http"
	"time"

	"github.com/google/uuid"
	"github.com/gorilla/mux"
	"gorm.io/gorm"
)

type API struct {
	db    *gorm.DB
	queue *execution.Queue
}

func NewAPI(db *gorm.DB, queue *execution.Queue) http.Handler {
	api := &API{db: db, queue: queue}
	router := mux.NewRouter()

	// Public routes (no authentication required)
	router.HandleFunc("/auth/register", api.Register).Methods("POST")
	router.HandleFunc("/auth/login", api.Login).Methods("POST")

	// Protected routes (authentication required)
	protected := router.PathPrefix("").Subrouter()
	protected.Use(AuthMiddleware)

	protected.HandleFunc("/auth/me", api.GetCurrentUser).Methods("GET")

	// Project routes
	protected.HandleFunc("/projects", api.GetProjects).Methods("GET")
	protected.HandleFunc("/projects", api.CreateProject).Methods("POST")
	protected.HandleFunc("/projects/{id}", api.GetProject).Methods("GET")
	protected.HandleFunc("/projects/{id}", api.UpdateProject).Methods("PUT")
	protected.HandleFunc("/projects/{id}", api.DeleteProject).Methods("DELETE")

	// Workflow routes
	protected.HandleFunc("/workflows", api.CreateWorkflow).Methods("POST")
	protected.HandleFunc("/workflows/{id}/execute", api.ExecuteWorkflow).Methods("POST")

	// Add CORS middleware
	handler := corsMiddleware(router)

	return handler
}

// CORS middleware to allow cross-origin requests
func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// Set CORS headers
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

		// Handle preflight requests
		if r.Method == "OPTIONS" {
			w.WriteHeader(http.StatusOK)
			return
		}

		next.ServeHTTP(w, r)
	})
}

type CreateWorkflowRequest struct {
	Name      string      `json:"name"`
	ProjectID string      `json:"project_id"`
	Policy    string      `json:"policy"`
	Nodes     []NodeInput `json:"nodes"`
}

// NodeInput now includes the Frontend ID
type NodeInput struct {
	ID       string         `json:"id"`
	Type     string         `json:"type"`
	Config   map[string]any `json:"config"`
	Position map[string]any `json:"position"`
}

func (api *API) CreateWorkflow(w http.ResponseWriter, r *http.Request) {
	var req CreateWorkflowRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	// Get user ID from context (set by auth middleware)
	userID, ok := r.Context().Value("userID").(uuid.UUID)
	if !ok {
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	// Parse and validate project ID
	projectID, err := uuid.Parse(req.ProjectID)
	if err != nil {
		http.Error(w, "Invalid project ID", http.StatusBadRequest)
		return
	}

	// Verify project belongs to user
	var project db.Project
	if err := api.db.Where("id = ? AND user_id = ?", projectID, userID).First(&project).Error; err != nil {
		http.Error(w, "Project not found", http.StatusNotFound)
		return
	}

	policyVal := req.Policy
	if policyVal == "" {
		policyVal = "unsupervised"
	}

	workflow := db.Workflow{
		UserID:    userID,
		ProjectID: projectID,
		Name:      req.Name,
		Policy:    policyVal,
	}

	if err := api.db.Create(&workflow).Error; err != nil {
		http.Error(w, "Failed to save workflow", http.StatusInternalServerError)
		return
	}

	for _, nodeInput := range req.Nodes {
		if nodeInput.ID == "" {
			http.Error(w, "Node ID from frontend is missing", http.StatusBadRequest)
			return
		}
		configData, _ := json.Marshal(nodeInput.Config)
		positionData, _ := json.Marshal(nodeInput.Position)
		node := db.Node{
			WorkflowID: workflow.ID,
			FrontendID: nodeInput.ID,
			Type:       nodeInput.Type,
			Config:     string(configData),
			Position:   string(positionData),
		}
		if err := api.db.Create(&node).Error; err != nil {
			http.Error(w, "Failed to save node", http.StatusInternalServerError)
			return
		}
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	// Return a structured response
	json.NewEncoder(w).Encode(map[string]interface{}{
		"workflow": workflow,
	})
}

func (api *API) ExecuteWorkflow(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	id, err := uuid.Parse(vars["id"])
	if err != nil {
		http.Error(w, "Invalid workflow ID format", http.StatusBadRequest)
		return
	}

	// **IMPROVEMENT 1: Get user ID and add detailed logging**
	userID, ok := r.Context().Value("userID").(uuid.UUID)
	if !ok {
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	// This log will be very helpful for debugging.
	// It will show you exactly what ID is being requested.
	log.Printf("Attempting to execute workflow ID: %s for user ID: %s", id, userID)

	var workflow db.Workflow
	// **IMPROVEMENT 2: Add security check to ensure user owns the workflow**
	if err := api.db.Where("id = ? AND user_id = ?", id, userID).First(&workflow).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			// This more descriptive error helps distinguish between "doesn't exist" and "not yours"
			http.Error(w, "Workflow not found or you do not have permission to access it", http.StatusNotFound)
		} else {
			http.Error(w, "Error fetching workflow from database", http.StatusInternalServerError)
		}
		return
	}

	var nodes []db.Node
	if err := api.db.Find(&nodes, "workflow_id = ?", id).Error; err != nil {
		http.Error(w, "Failed to fetch nodes for the workflow", http.StatusInternalServerError)
		return
	}

	var reqBody struct {
		Edges []struct {
			Source string `json:"source"`
			Target string `json:"target"`
		} `json:"edges"`
	}

	bodyBytes, _ := io.ReadAll(r.Body)
	r.Body = io.NopCloser(bytes.NewBuffer(bodyBytes))

	if err := json.NewDecoder(r.Body).Decode(&reqBody); err != nil {
		http.Error(w, fmt.Sprintf("Invalid request body for edges: %v", err), http.StatusBadRequest)
		return
	}

	connections := make(map[string][]string)
	for _, edge := range reqBody.Edges {
		connections[edge.Source] = append(connections[edge.Source], edge.Target)
	}

	now := time.Now()
	run := db.Run{
		WorkflowID: workflow.ID,
		Status:     "queued",
		StartedAt:  &now,
	}
	if err := api.db.Create(&run).Error; err != nil {
		http.Error(w, "Failed to create execution run record", http.StatusInternalServerError)
		return
	}

	workflowData := struct {
		RunID       uuid.UUID           `json:"run_id"`
		Workflow    db.Workflow         `json:"workflow"`
		Nodes       []db.Node           `json:"nodes"`
		Connections map[string][]string `json:"connections"`
	}{
		RunID:       run.ID,
		Workflow:    workflow,
		Nodes:       nodes,
		Connections: connections,
	}

	if err := api.queue.Enqueue(workflowData); err != nil {
		// Update run status to failed if enqueue fails
		api.db.Model(&run).Update("status", "failed")
		http.Error(w, "Failed to queue workflow for execution", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string]string{"status": "queued", "run_id": run.ID.String()})
}
