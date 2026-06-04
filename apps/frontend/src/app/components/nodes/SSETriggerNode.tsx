import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * SseTriggerNode component.
 * This node acts as a trigger, initiating a workflow when it receives
 * Server-Sent Events (SSE) from a specified URL.
 */
export function SseTriggerNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for the URL from which to receive SSE
  const [url, setUrl] = useState(data.config?.url || '');

  /**
   * Saves the current configuration of the SSE Trigger node.
   */
  const saveConfig = () => {
    data.config = { url };
    setNodes(nodes =>
      nodes.map(node =>
        node.id === id ? { ...node, data: { ...node.data } } : node
      )
    );
  };

  /**
   * Defines the content of the configuration panel for the SSE Trigger node.
   */
  const configPanel = (
    <div className="space-y-3">
      <div>
        <label htmlFor={`url-${id}`} className="block text-xs font-medium mb-1">URL</label>
        <input
          id={`url-${id}`}
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://example.com/events"
          className="w-full p-1 text-xs border rounded"
        />
        <p className="text-xs text-gray-500 mt-1">Enter the URL from which to receive server-sent events.</p>
      </div>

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
      color="purple" // Distinct color for SSE triggers
      nodeType="SSE Trigger"
      hasTargetHandle={false} // It's a trigger
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}
