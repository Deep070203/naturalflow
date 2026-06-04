package db

import (
	"time"

	"github.com/google/uuid"
	// "gorm.io/gorm"
)

type User struct {
	ID        uuid.UUID `gorm:"type:uuid;primaryKey;default:gen_random_uuid()" json:"id"`
	Email     string    `gorm:"type:text;unique;not null" json:"email"`
	Password  string    `gorm:"type:text;not null" json:"-"`
	Name      string    `gorm:"type:text" json:"name"`
	CreatedAt time.Time `gorm:"default:now()" json:"created_at"`
}

type Project struct {
	ID          uuid.UUID `gorm:"type:uuid;primaryKey;default:gen_random_uuid()" json:"id"`
	UserID      uuid.UUID `gorm:"type:uuid;not null" json:"user_id"`
	Name        string    `gorm:"type:text;not null" json:"name"`
	Description string    `gorm:"type:text" json:"description"`
	CreatedAt   time.Time `gorm:"default:now()" json:"created_at"`
	UpdatedAt   time.Time `gorm:"default:now()" json:"updated_at"`
}

type Workflow struct {
	ID        uuid.UUID `gorm:"type:uuid;primaryKey;default:gen_random_uuid()" json:"id"`
	UserID    uuid.UUID `gorm:"type:uuid;not null" json:"user_id"`
	ProjectID uuid.UUID `gorm:"type:uuid;not null" json:"project_id"`
	Name      string    `gorm:"type:text;not null" json:"name"`
	Policy    string    `gorm:"type:text;default:'unsupervised'" json:"policy"`
	CreatedAt time.Time `gorm:"default:now()" json:"created_at"`
}

type Node struct {
	ID         uuid.UUID `gorm:"type:uuid;primaryKey;default:gen_random_uuid()" json:"id"`
	WorkflowID uuid.UUID `gorm:"type:uuid;not null;index"` // Added index for performance
	// FrontendID is now just NOT NULL. The uniqueness is handled by the application logic per workflow.
	FrontendID string    `gorm:"type:text;not null;index"` // Added index for performance
	Type       string    `gorm:"type:text;not null" json:"type"`
	Config     string    `gorm:"type:jsonb;not null" json:"config"`
	Position   string    `gorm:"type:jsonb;not null" json:"position"`
	CreatedAt  time.Time `gorm:"default:now()" json:"created_at"`
}

type Run struct {
	ID         uuid.UUID  `gorm:"type:uuid;primaryKey;default:gen_random_uuid()" json:"id"`
	WorkflowID uuid.UUID  `gorm:"type:uuid;not null" json:"workflow_id"`
	Status     string     `gorm:"type:text;not null" json:"status"`
	Logs       *string    `gorm:"type:jsonb" json:"logs"`
	StartedAt  *time.Time `json:"started_at"`
	FinishedAt *time.Time `json:"finished_at"`
}

// REMOVED the BeforeCreate hook for Node.
// The frontend is now responsible for providing valid Config and Position JSON.
