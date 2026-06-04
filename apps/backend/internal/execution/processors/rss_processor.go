package processors

import (
	"encoding/json"
	"fmt"
	"net/http"

	"github.com/mmcdole/gofeed"
)

// RSSFeedProcessor handles the logic for processing RSS feed nodes.
type RSSFeedProcessor struct{}

// RSSFeedConfig matches the structure of the config object from the RSSFeedNode on the frontend.
type RSSFeedConfig struct {
	FeedURL   string `json:"feedUrl"`
	ItemLimit int    `json:"itemLimit"`
}

// Process fetches an RSS feed based on the provided configuration.
// The `input` parameter is included to match the processor interface, but is not used by the RSS Feed node
// as it's typically a starting node or triggered by a schedule.
func (p *RSSFeedProcessor) Process(configJSON string, input interface{}) (interface{}, error) {
	var config RSSFeedConfig
	if err := json.Unmarshal([]byte(configJSON), &config); err != nil {
		return nil, fmt.Errorf("failed to unmarshal RSS feed config: %w", err)
	}

	if config.FeedURL == "" {
		return nil, fmt.Errorf("RSS feed URL is required")
	}

	// Use a custom HTTP client to avoid issues with some servers
	client := &http.Client{}
	fp := gofeed.NewParser()
	fp.Client = client

	feed, err := fp.ParseURL(config.FeedURL)
	if err != nil {
		return nil, fmt.Errorf("failed to parse RSS feed from URL %s: %w", config.FeedURL, err)
	}

	// Limit the number of items if specified
	limit := config.ItemLimit
	if limit <= 0 || limit > len(feed.Items) {
		limit = len(feed.Items)
	}
	
	// We can return the entire feed object or a simplified version.
	// For now, let's return the limited items.
	outputItems := feed.Items[:limit]

	fmt.Printf("Successfully fetched %d items from %s\n", len(outputItems), config.FeedURL)

	// The output will be a slice of gofeed.Item pointers, which can be marshaled to JSON
	// and used by subsequent nodes in the workflow.
	return outputItems, nil
}
