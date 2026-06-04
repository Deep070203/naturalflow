package api

import (
    "encoding/json"
    "net/http"
    "naturalflow/internal/db"

    "github.com/google/uuid"
    "github.com/gorilla/mux"
)

type CreateProjectRequest struct {
    Name        string `json:"name"`
    Description string `json:"description"`
}

type ProjectResponse struct {
    ID            uuid.UUID `json:"id"`
    Name          string    `json:"name"`
    Description   string    `json:"description"`
    CreatedAt     string    `json:"createdAt"`
    UpdatedAt     string    `json:"updatedAt"`
    WorkflowCount int       `json:"workflowCount"`
}

// GetProjects returns all projects for the authenticated user
func (api *API) GetProjects(w http.ResponseWriter, r *http.Request) {
    // Get user ID from context (set by auth middleware)
    userID, ok := r.Context().Value("userID").(uuid.UUID)
    if !ok {
        w.Header().Set("Content-Type", "application/json")
        w.WriteHeader(http.StatusUnauthorized)
        json.NewEncoder(w).Encode(map[string]string{"message": "Unauthorized"})
        return
    }

    var projects []db.Project
    if err := api.db.Where("user_id = ?", userID).Order("updated_at DESC").Find(&projects).Error; err != nil {
        w.Header().Set("Content-Type", "application/json")
        w.WriteHeader(http.StatusInternalServerError)
        json.NewEncoder(w).Encode(map[string]string{"message": "Failed to fetch projects"})
        return
    }

    // Convert to response format and get workflow counts
    var projectResponses []ProjectResponse
    for _, project := range projects {
        var workflowCount int64
        api.db.Model(&db.Workflow{}).Where("project_id = ?", project.ID).Count(&workflowCount)

        projectResponses = append(projectResponses, ProjectResponse{
            ID:            project.ID,
            Name:          project.Name,
            Description:   project.Description,
            CreatedAt:     project.CreatedAt.Format("2006-01-02T15:04:05Z"),
            UpdatedAt:     project.UpdatedAt.Format("2006-01-02T15:04:05Z"),
            WorkflowCount: int(workflowCount),
        })
    }

    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(projectResponses)
}

// CreateProject creates a new project for the authenticated user
func (api *API) CreateProject(w http.ResponseWriter, r *http.Request) {
    var req CreateProjectRequest
    if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
        w.Header().Set("Content-Type", "application/json")
        w.WriteHeader(http.StatusBadRequest)
        json.NewEncoder(w).Encode(map[string]string{"message": "Invalid request body"})
        return
    }

    // Validate required fields
    if req.Name == "" {
        w.Header().Set("Content-Type", "application/json")
        w.WriteHeader(http.StatusBadRequest)
        json.NewEncoder(w).Encode(map[string]string{"message": "Project name is required"})
        return
    }

    // Get user ID from context (set by auth middleware)
    userID, ok := r.Context().Value("userID").(uuid.UUID)
    if !ok {
        w.Header().Set("Content-Type", "application/json")
        w.WriteHeader(http.StatusUnauthorized)
        json.NewEncoder(w).Encode(map[string]string{"message": "Unauthorized"})
        return
    }

    project := db.Project{
        UserID:      userID,
        Name:        req.Name,
        Description: req.Description,
    }

    if err := api.db.Create(&project).Error; err != nil {
        w.Header().Set("Content-Type", "application/json")
        w.WriteHeader(http.StatusInternalServerError)
        json.NewEncoder(w).Encode(map[string]string{"message": "Failed to create project"})
        return
    }

    // Return the created project
    response := ProjectResponse{
        ID:            project.ID,
        Name:          project.Name,
        Description:   project.Description,
        CreatedAt:     project.CreatedAt.Format("2006-01-02T15:04:05Z"),
        UpdatedAt:     project.UpdatedAt.Format("2006-01-02T15:04:05Z"),
        WorkflowCount: 0,
    }

    w.Header().Set("Content-Type", "application/json")
    w.WriteHeader(http.StatusCreated)
    json.NewEncoder(w).Encode(response)
}

// GetProject returns a specific project by ID
func (api *API) GetProject(w http.ResponseWriter, r *http.Request) {
    vars := mux.Vars(r)
    projectID, err := uuid.Parse(vars["id"])
    if err != nil {
        w.Header().Set("Content-Type", "application/json")
        w.WriteHeader(http.StatusBadRequest)
        json.NewEncoder(w).Encode(map[string]string{"message": "Invalid project ID"})
        return
    }

    // Get user ID from context (set by auth middleware)
    userID, ok := r.Context().Value("userID").(uuid.UUID)
    if !ok {
        w.Header().Set("Content-Type", "application/json")
        w.WriteHeader(http.StatusUnauthorized)
        json.NewEncoder(w).Encode(map[string]string{"message": "Unauthorized"})
        return
    }

    var project db.Project
    if err := api.db.Where("id = ? AND user_id = ?", projectID, userID).First(&project).Error; err != nil {
        w.Header().Set("Content-Type", "application/json")
        w.WriteHeader(http.StatusNotFound)
        json.NewEncoder(w).Encode(map[string]string{"message": "Project not found"})
        return
    }

    // Get workflow count
    var workflowCount int64
    api.db.Model(&db.Workflow{}).Where("project_id = ?", project.ID).Count(&workflowCount)

    response := ProjectResponse{
        ID:            project.ID,
        Name:          project.Name,
        Description:   project.Description,
        CreatedAt:     project.CreatedAt.Format("2006-01-02T15:04:05Z"),
        UpdatedAt:     project.UpdatedAt.Format("2006-01-02T15:04:05Z"),
        WorkflowCount: int(workflowCount),
    }

    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(response)
}

// UpdateProject updates an existing project
func (api *API) UpdateProject(w http.ResponseWriter, r *http.Request) {
    vars := mux.Vars(r)
    projectID, err := uuid.Parse(vars["id"])
    if err != nil {
        w.Header().Set("Content-Type", "application/json")
        w.WriteHeader(http.StatusBadRequest)
        json.NewEncoder(w).Encode(map[string]string{"message": "Invalid project ID"})
        return
    }

    var req CreateProjectRequest
    if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
        w.Header().Set("Content-Type", "application/json")
        w.WriteHeader(http.StatusBadRequest)
        json.NewEncoder(w).Encode(map[string]string{"message": "Invalid request body"})
        return
    }

    // Get user ID from context (set by auth middleware)
    userID, ok := r.Context().Value("userID").(uuid.UUID)
    if !ok {
        w.Header().Set("Content-Type", "application/json")
        w.WriteHeader(http.StatusUnauthorized)
        json.NewEncoder(w).Encode(map[string]string{"message": "Unauthorized"})
        return
    }

    var project db.Project
    if err := api.db.Where("id = ? AND user_id = ?", projectID, userID).First(&project).Error; err != nil {
        w.Header().Set("Content-Type", "application/json")
        w.WriteHeader(http.StatusNotFound)
        json.NewEncoder(w).Encode(map[string]string{"message": "Project not found"})
        return
    }

    // Update project fields
    if req.Name != "" {
        project.Name = req.Name
    }
    project.Description = req.Description

    if err := api.db.Save(&project).Error; err != nil {
        w.Header().Set("Content-Type", "application/json")
        w.WriteHeader(http.StatusInternalServerError)
        json.NewEncoder(w).Encode(map[string]string{"message": "Failed to update project"})
        return
    }

    // Get workflow count
    var workflowCount int64
    api.db.Model(&db.Workflow{}).Where("project_id = ?", project.ID).Count(&workflowCount)

    response := ProjectResponse{
        ID:            project.ID,
        Name:          project.Name,
        Description:   project.Description,
        CreatedAt:     project.CreatedAt.Format("2006-01-02T15:04:05Z"),
        UpdatedAt:     project.UpdatedAt.Format("2006-01-02T15:04:05Z"),
        WorkflowCount: int(workflowCount),
    }

    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(response)
}

// DeleteProject deletes a project and all its workflows
func (api *API) DeleteProject(w http.ResponseWriter, r *http.Request) {
    vars := mux.Vars(r)
    projectID, err := uuid.Parse(vars["id"])
    if err != nil {
        w.Header().Set("Content-Type", "application/json")
        w.WriteHeader(http.StatusBadRequest)
        json.NewEncoder(w).Encode(map[string]string{"message": "Invalid project ID"})
        return
    }

    // Get user ID from context (set by auth middleware)
    userID, ok := r.Context().Value("userID").(uuid.UUID)
    if !ok {
        w.Header().Set("Content-Type", "application/json")
        w.WriteHeader(http.StatusUnauthorized)
        json.NewEncoder(w).Encode(map[string]string{"message": "Unauthorized"})
        return
    }

    var project db.Project
    if err := api.db.Where("id = ? AND user_id = ?", projectID, userID).First(&project).Error; err != nil {
        w.Header().Set("Content-Type", "application/json")
        w.WriteHeader(http.StatusNotFound)
        json.NewEncoder(w).Encode(map[string]string{"message": "Project not found"})
        return
    }

    // Delete all workflows in the project first (cascade delete)
    if err := api.db.Where("project_id = ?", projectID).Delete(&db.Workflow{}).Error; err != nil {
        w.Header().Set("Content-Type", "application/json")
        w.WriteHeader(http.StatusInternalServerError)
        json.NewEncoder(w).Encode(map[string]string{"message": "Failed to delete project workflows"})
        return
    }

    // Delete the project
    if err := api.db.Delete(&project).Error; err != nil {
        w.Header().Set("Content-Type", "application/json")
        w.WriteHeader(http.StatusInternalServerError)
        json.NewEncoder(w).Encode(map[string]string{"message": "Failed to delete project"})
        return
    }

    w.Header().Set("Content-Type", "application/json")
    w.WriteHeader(http.StatusOK)
    json.NewEncoder(w).Encode(map[string]string{"message": "Project deleted successfully"})
}