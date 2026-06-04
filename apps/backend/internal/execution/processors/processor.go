package processors

// Processor is the interface that all node processors must implement.
type Processor interface {
	// Process executes the logic for a given node.
	// It takes the node's configuration as a JSON string and the combined
	// output from its preceding nodes as input.
	// It returns the output of the node's execution or an error.
	Process(configJSON string, input interface{}) (interface{}, error)
}