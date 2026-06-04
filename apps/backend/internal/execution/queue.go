package execution

import (
	"context"
	"encoding/json"
	// "naturalflow/internal/db"

	"github.com/redis/go-redis/v9"
	"gorm.io/gorm"
)

type Queue struct {
	client *redis.Client
	db     *gorm.DB
}

func NewQueue(client *redis.Client, db *gorm.DB) *Queue {
	return &Queue{client: client, db: db}
}

func (q *Queue) Enqueue(workflowData interface{}) error {
	data, err := json.Marshal(workflowData)
	if err != nil {
		return err
	}
	return q.client.RPush(context.Background(), "workflows", data).Err()
}