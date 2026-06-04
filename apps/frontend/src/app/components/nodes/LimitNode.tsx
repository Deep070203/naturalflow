import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * LimitNode component.
 * This node limits the number of items passed through the workflow,
 * either keeping items from the beginning or the end of the input data.
 */
export function LimitNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for the maximum number of items to keep
  const [maxItems, setMaxItems] = useState(data.config?.maxItems || 1);
  // State for where to keep items from ('firstItems' or 'lastItems')
  const [keep, setKeep] = useState(data.config?.keep || 'firstItems');

  /**
   * Saves the current configuration of the Limit node.
   */
  const saveConfig = () => {
    data.config = { maxItems, keep };
    setNodes(nodes =>
      nodes.map(node =>
        node.id === id ? { ...node, data: { ...node.data } } : node
      )
    );
  };

  /**
   * Defines the content of the configuration panel for the Limit node.
   */
  const configPanel = (
    <div className="space-y-3">
      <div>
        <label htmlFor={`maxItems-${id}`} className="block text-xs font-medium mb-1">Max Items</label>
        <input
          id={`maxItems-${id}`}
          type="number"
          value={maxItems}
          onChange={(e) => setMaxItems(parseInt(e.target.value) || 1)}
          min="1"
          className="w-full p-1 text-xs border rounded"
        />
        <p className="text-xs text-gray-500 mt-1">The maximum number of items to keep.</p>
      </div>

      <div>
        <label htmlFor={`keep-${id}`} className="block text-xs font-medium mb-1">Keep</label>
        <select
          id={`keep-${id}`}
          value={keep}
          onChange={(e) => setKeep(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="firstItems">First Items</option>
          <option value="lastItems">Last Items</option>
        </select>
        <p className="text-xs text-gray-500 mt-1">If items are removed, keep from the beginning or end of the input data.</p>
      </div>

      <button
        className="w-full p-1 bg-gray-500 text-white text-xs rounded hover:bg-gray-600"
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
      color="gray" // Distinct color for flow control
      nodeType="Limit"
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}
