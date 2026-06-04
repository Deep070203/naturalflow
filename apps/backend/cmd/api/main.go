package main

import (
	"fmt"
	"log"
	"net/http"
	"naturalflow/internal/api"
	"naturalflow/internal/db"
	"naturalflow/internal/execution"
	_ "github.com/jackc/pgx/v5/stdlib"
	"github.com/redis/go-redis/v9"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

func main() {
	// Initialize database
	dsn := "host=127.0.0.1 user=postgres password=postgres dbname=orchestrator port=5435 sslmode=disable"
	dbConn, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}

	// Auto-migrate database schema
	err = dbConn.AutoMigrate(&db.User{}, &db.Project{}, &db.Workflow{}, &db.Node{}, &db.Run{})
	if err != nil {
		log.Fatalf("Failed to migrate database: %v", err)
	}

	// Initialize Redis
	redisClient := redis.NewClient(&redis.Options{
		Addr: "localhost:6379",
	})

	// Initialize queue
	queue := execution.NewQueue(redisClient, dbConn)

	// Start worker in a separate goroutine
	go queue.StartWorker()

	// Initialize API
	apiHandler := api.NewAPI(dbConn, queue)

	// Start server
	fmt.Println("Server starting on :8080")
	err = http.ListenAndServe(":8080", apiHandler)
	if err != nil {
		log.Fatalf("Server failed: %v", err)
	}
}
