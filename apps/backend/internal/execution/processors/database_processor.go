package processors

import (
	"context"
	"database/sql"
	"encoding/json"
	"fmt"
	"time"

	_ "github.com/jackc/pgx/v5/stdlib"
)

// DatabaseProcessor executes SQL operations on remote databases.
type DatabaseProcessor struct{}

type DatabaseConfig struct {
	Operation        string `json:"operation"` // 'query', 'insert', 'update', 'delete'
	ConnectionString string `json:"connectionString"`
	Query            string `json:"query"`
}

func (p *DatabaseProcessor) Process(configJSON string, input interface{}) (interface{}, error) {
	var config DatabaseConfig
	if err := json.Unmarshal([]byte(configJSON), &config); err != nil {
		return nil, fmt.Errorf("failed to unmarshal database config: %w", err)
	}

	if config.ConnectionString == "" {
		return nil, fmt.Errorf("connection string is required")
	}
	if config.Query == "" {
		return nil, fmt.Errorf("sql query is required")
	}

	// Connect to database (using standard pgx driver)
	db, err := sql.Open("pgx", config.ConnectionString)
	if err != nil {
		return nil, fmt.Errorf("failed to open database connection: %w", err)
	}
	defer db.Close()

	ctx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
	defer cancel()

	fmt.Printf("Executing SQL database operation: %s\n", config.Operation)

	switch config.Operation {
	case "query":
		rows, err := db.QueryContext(ctx, config.Query)
		if err != nil {
			return nil, fmt.Errorf("query execution failed: %w", err)
		}
		defer rows.Close()

		return scanRows(rows)

	case "insert", "update", "delete":
		res, err := db.ExecContext(ctx, config.Query)
		if err != nil {
			return nil, fmt.Errorf("query execution failed: %w", err)
		}
		rowsAffected, err := res.RowsAffected()
		if err != nil {
			return map[string]interface{}{"status": "success"}, nil
		}
		return map[string]interface{}{"status": "success", "rows_affected": rowsAffected}, nil

	default:
		return nil, fmt.Errorf("unknown database operation: %s", config.Operation)
	}
}

func scanRows(rows *sql.Rows) ([]map[string]interface{}, error) {
	cols, err := rows.Columns()
	if err != nil {
		return nil, err
	}

	var results []map[string]interface{}
	for rows.Next() {
		rowVals := make([]interface{}, len(cols))
		rowValPtrs := make([]interface{}, len(cols))
		for i := range rowVals {
			rowValPtrs[i] = &rowVals[i]
		}

		if err := rows.Scan(rowValPtrs...); err != nil {
			return nil, err
		}

		rowMap := make(map[string]interface{})
		for i, colName := range cols {
			val := rowVals[i]
			if b, ok := val.([]byte); ok {
				rowMap[colName] = string(b)
			} else {
				rowMap[colName] = val
			}
		}
		results = append(results, rowMap)
	}

	// Return empty slice instead of nil if there are no rows
	if results == nil {
		results = []map[string]interface{}{}
	}
	return results, nil
}
