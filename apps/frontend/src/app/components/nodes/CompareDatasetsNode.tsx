import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * CompareDatasetsNode component.
 * This node compares two datasets (or sets of items) to find differences,
 * common elements, or unique entries. It requires a configuration panel
 * to define the comparison criteria.
 */
export function CompareDatasetsNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for the comparison type (e.g., 'intersection', 'difference', 'union')
  const [comparisonType, setComparisonType] = useState(data.config?.comparisonType || 'intersection');
  // State for the key field(s) to use for comparison
  const [keyFields, setKeyFields] = useState(data.config?.keyFields || '');
  // State to determine if the comparison should be case-sensitive
  const [caseSensitive, setCaseSensitive] = useState(data.config?.caseSensitive || false);

  /**
   * Saves the current configuration of the Compare Datasets node.
   */
  const saveConfig = () => {
    data.config = { comparisonType, keyFields, caseSensitive };
    setNodes(nodes =>
      nodes.map(node =>
        node.id === id ? { ...node, data: { ...node.data } } : node
      )
    );
  };

  /**
   * Defines the content of the configuration panel for the Compare Datasets node.
   */
  const configPanel = (
    <div className="space-y-3">
      <div>
        <label htmlFor={`comparisonType-${id}`} className="block text-xs font-medium mb-1">Comparison Type</label>
        <select
          id={`comparisonType-${id}`}
          value={comparisonType}
          onChange={(e) => setComparisonType(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="intersection">Intersection (Common items)</option>
          <option value="differenceA">Difference (Items only in first input)</option>
          <option value="differenceB">Difference (Items only in second input)</option>
          <option value="symmetricDifference">Symmetric Difference (Items unique to either input)</option>
          <option value="union">Union (All unique items)</option>
        </select>
      </div>

      <div>
        <label htmlFor={`keyFields-${id}`} className="block text-xs font-medium mb-1">Key Fields (comma-separated)</label>
        <input
          id={`keyFields-${id}`}
          type="text"
          value={keyFields}
          onChange={(e) => setKeyFields(e.target.value)}
          placeholder="e.g., id, email"
          className="w-full p-1 text-xs border rounded"
        />
        <p className="text-xs text-gray-500 mt-1">Fields to use for identifying unique items across datasets.</p>
      </div>

      <div className="flex items-center">
        <input
          id={`caseSensitive-${id}`}
          type="checkbox"
          checked={caseSensitive}
          onChange={(e) => setCaseSensitive(e.target.checked)}
          className="mr-2"
        />
        <label htmlFor={`caseSensitive-${id}`} className="text-xs font-medium">Case-sensitive comparison</label>
      </div>

      <button
        className="w-full p-1 bg-orange-500 text-white text-xs rounded hover:bg-orange-600"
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
      color="orange" // Assigning a distinct color for this node type
      nodeType="Compare Datasets"
      hasTargetHandle={true} // Typically receives two inputs for comparison
      hasSourceHandle={true}  // And outputs the comparison result
      configPanel={configPanel}
    />
  );
}