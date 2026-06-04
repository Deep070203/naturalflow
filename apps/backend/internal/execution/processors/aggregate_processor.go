package processors

import (
	"encoding/json"
	"fmt"
	"reflect"
	"strconv"
)

// AggregateProcessor handles the logic for the "Aggregate" node.
type AggregateProcessor struct{}

// AggregateConfig defines the configuration options for the node,
// matching the frontend component.
type AggregateConfig struct {
	AggregationMethod string `json:"aggregationMethod"` // e.g., "merge", "sum", "average", "count", "groupBy"
	AggregateField    string `json:"aggregateField"`    // Field to use for sum, average, count, or groupBy
}

// Process combines multiple inputs into a single output based on the node's configuration.
// The 'input' for this processor is expected to be a slice of outputs from parent nodes.
func (p *AggregateProcessor) Process(config string, input interface{}) (interface{}, error) {
	var nodeConfig AggregateConfig
	if err := json.Unmarshal([]byte(config), &nodeConfig); err != nil {
		return nil, fmt.Errorf("invalid aggregate node configuration: %w", err)
	}

	// The input for an aggregate node must be a slice of interfaces.
	inputs, ok := input.([]interface{})
	if !ok {
		return nil, fmt.Errorf("aggregate node input is not a slice, but %T", input)
	}

	// If there are no inputs, return an empty result based on the method.
	if len(inputs) == 0 {
		switch nodeConfig.AggregationMethod {
		case "count":
			return 0, nil
		case "sum", "average":
			return 0.0, nil
		default:
			return []interface{}{}, nil
		}
	}

	switch nodeConfig.AggregationMethod {
	case "merge":
		return inputs, nil // Simply return the list of all inputs
	case "sum":
		return p.sum(inputs, nodeConfig.AggregateField)
	case "average":
		return p.average(inputs, nodeConfig.AggregateField)
	case "count":
		return len(inputs), nil
	case "groupBy":
		return p.groupBy(inputs, nodeConfig.AggregateField)
	default:
		return nil, fmt.Errorf("unknown aggregation method: %s", nodeConfig.AggregationMethod)
	}
}

// sum calculates the sum of a specific field from a slice of inputs.
func (p *AggregateProcessor) sum(inputs []interface{}, field string) (float64, error) {
	if field == "" {
		return 0, fmt.Errorf("aggregate field is required for 'sum' operation")
	}
	var total float64
	for _, item := range inputs {
		val, err := p.extractNumber(item, field)
		if err != nil {
			// For sum, we can choose to ignore items that don't have the field or are not numbers.
			continue
		}
		total += val
	}
	return total, nil
}

// average calculates the average of a specific field from a slice of inputs.
func (p *AggregateProcessor) average(inputs []interface{}, field string) (float64, error) {
	if field == "" {
		return 0, fmt.Errorf("aggregate field is required for 'average' operation")
	}
	var total float64
	var count int
	for _, item := range inputs {
		val, err := p.extractNumber(item, field)
		if err != nil {
			continue
		}
		total += val
		count++
	}
	if count == 0 {
		return 0, nil // Avoid division by zero
	}
	return total / float64(count), nil
}

// groupBy groups items based on the value of a specific field.
func (p *AggregateProcessor) groupBy(inputs []interface{}, field string) (map[string][]interface{}, error) {
	if field == "" {
		return nil, fmt.Errorf("aggregate field is required for 'groupBy' operation")
	}
	groups := make(map[string][]interface{})
	for _, item := range inputs {
		itemMap, ok := item.(map[string]interface{})
		if !ok {
			continue // Skip items that are not maps
		}
		keyVal, ok := itemMap[field]
		if !ok {
			continue // Skip items that don't have the group-by field
		}
		keyStr := fmt.Sprintf("%v", keyVal)
		groups[keyStr] = append(groups[keyStr], item)
	}
	return groups, nil
}

// extractNumber attempts to get a numeric value from a field within an item.
func (p *AggregateProcessor) extractNumber(item interface{}, field string) (float64, error) {
	itemMap, ok := item.(map[string]interface{})
	if !ok {
		return 0, fmt.Errorf("item is not a map")
	}
	val, ok := itemMap[field]
	if !ok {
		return 0, fmt.Errorf("field '%s' not found in item", field)
	}

	// Use reflection to handle different numeric types (int, float64, etc.)
	v := reflect.ValueOf(val)
	switch v.Kind() {
	case reflect.Int, reflect.Int8, reflect.Int16, reflect.Int32, reflect.Int64:
		return float64(v.Int()), nil
	case reflect.Uint, reflect.Uint8, reflect.Uint16, reflect.Uint32, reflect.Uint64:
		return float64(v.Uint()), nil

	case reflect.Float32, reflect.Float64:
		return v.Float(), nil
	case reflect.String:
		return strconv.ParseFloat(v.String(), 64)
	default:
		return 0, fmt.Errorf("field '%s' is not a number", field)
	}
}