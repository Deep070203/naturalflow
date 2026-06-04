import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * AggregateNode component.
 * This node is used to combine or summarize data from multiple inputs.
 * It requires a configuration panel to define the aggregation method and fields.
 */
export function AggregateNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for aggregation method (e.g., 'sum', 'average', 'count', 'merge')
  const [aggregationMethod, setAggregationMethod] = useState(data.config?.aggregationMethod || 'merge');
  // State for the field(s) to aggregate on, if applicable
  const [aggregateField, setAggregateField] = useState(data.config?.aggregateField || '');

  /**
   * Saves the current configuration of the Aggregate node to its data.
   * This function is called when the user clicks the "Save Configuration" button.
   */
  const saveConfig = () => {
    // Update the node's configuration object
    data.config = { aggregationMethod, aggregateField };

    // Trigger a ReactFlow update to ensure the node's data is persisted
    setNodes(nodes =>
      nodes.map(node =>
        node.id === id ? { ...node, data: { ...node.data } } : node
      )
    );
  };

  /**
   * Defines the content of the configuration panel for the Aggregate node.
   * This panel allows users to specify how data should be aggregated.
   */
  const configPanel = (
    <div className="space-y-3">
      <div>
        <label htmlFor={`aggregationMethod-${id}`} className="block text-xs font-medium mb-1">Aggregation Method</label>
        <select
          id={`aggregationMethod-${id}`}
          value={aggregationMethod}
          onChange={(e) => setAggregationMethod(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="merge">Merge All</option>
          <option value="sum">Sum</option>
          <option value="average">Average</option>
          <option value="count">Count</option>
          <option value="groupBy">Group By</option>
          {/* Add more aggregation methods as needed */}
        </select>
      </div>

      {aggregationMethod === 'groupBy' && (
        <div>
          <label htmlFor={`aggregateField-${id}`} className="block text-xs font-medium mb-1">Field to Group By</label>
          <input
            id={`aggregateField-${id}`}
            type="text"
            value={aggregateField}
            onChange={(e) => setAggregateField(e.target.value)}
            placeholder="e.g., category, user_id"
            className="w-full p-1 text-xs border rounded"
          />
        </div>
      )}

      <button
        className="w-full p-1 bg-purple-500 text-white text-xs rounded hover:bg-purple-600"
        onClick={saveConfig}
      >
        Save Configuration
      </button>
    </div>
  );

  return (
    <BaseNode
      data={data}
      id={id}
      color="purple" // Assigning a distinct color for this node type
      nodeType="Aggregate"
      hasTargetHandle={true} // Aggregate nodes typically receive incoming connections
      hasSourceHandle={true}  // And produce outgoing connections
      configPanel={configPanel} // Pass the defined config panel to BaseNode
    />
  );
}