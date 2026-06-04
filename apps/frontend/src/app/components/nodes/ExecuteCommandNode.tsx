import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * ExecuteCommandNode component.
 * This node allows running shell commands on the host machine where the backend (n8n) is running.
 * It requires configuration for the command to execute and execution behavior.
 */
export function ExecuteCommandNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for whether to execute the command once or for each input item
  const [executeOnce, setExecuteOnce] = useState(data.config?.executeOnce ?? true);
  // State for the command string to be executed
  const [command, setCommand] = useState(data.config?.command || '');

  /**
   * Saves the current configuration of the Execute Command node.
   */
  const saveConfig = () => {
    data.config = { executeOnce, command };
    setNodes(nodes =>
      nodes.map(node =>
        node.id === id ? { ...node, data: { ...node.data } } : node
      )
    );
  };

  /**
   * Defines the content of the configuration panel for the Execute Command node.
   */
  const configPanel = (
    <div className="space-y-3">
      <div className="flex items-center">
        <input
          id={`executeOnce-${id}`}
          type="checkbox"
          checked={executeOnce}
          onChange={(e) => setExecuteOnce(e.target.checked)}
          className="mr-2"
        />
        <label htmlFor={`executeOnce-${id}`} className="text-xs font-medium">Execute Once (for all items)</label>
        <p className="text-xs text-gray-500 ml-2">(Uncheck to run for each input item)</p>
      </div>

      <div>
        <label htmlFor={`command-${id}`} className="block text-xs font-medium mb-1">Command</label>
        <textarea
          id={`command-${id}`}
          value={command}
          onChange={(e) => setCommand(e.target.value)}
          placeholder="e.g., ls -la /path/to/dir"
          rows={5}
          className="w-full p-1 text-xs border rounded font-mono resize-y"
        />
        <p className="text-xs text-gray-500 mt-1">Enter the shell command(s) to execute. Use `&&` or new lines for multiple commands.</p>
      </div>

      <button
        className="w-full p-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600"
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
      color="blue" // Distinct color for command execution
      nodeType="Execute Command"
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}