import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * CodeNode component.
 * This node allows users to execute custom code (e.g., JavaScript) within the workflow.
 * It requires a configuration panel with a code editor area.
 */
export function CodeNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for the programming language of the code snippet
  const [language, setLanguage] = useState(data.config?.language || 'javascript');
  // State for the actual code snippet
  const [code, setCode] = useState(data.config?.code || '// Write your code here\nreturn items;');

  /**
   * Saves the current configuration of the Code node.
   */
  const saveConfig = () => {
    data.config = { language, code };
    setNodes(nodes =>
      nodes.map(node =>
        node.id === id ? { ...node, data: { ...node.data } } : node
      )
    );
  };

  /**
   * Defines the content of the configuration panel for the Code node.
   */
  const configPanel = (
    <div className="space-y-3">
      <div>
        <label htmlFor={`language-${id}`} className="block text-xs font-medium mb-1">Language</label>
        <select
          id={`language-${id}`}
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="javascript">JavaScript</option>
          <option value="python">Python</option>
          {/* Add more languages as supported by your backend */}
        </select>
      </div>

      <div>
        <label htmlFor={`code-${id}`} className="block text-xs font-medium mb-1">Code</label>
        <textarea
          id={`code-${id}`}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Enter your code here..."
          rows={10}
          className="w-full p-1 text-xs border rounded font-mono"
          style={{ minHeight: '150px' }} // Ensure a reasonable default height
        />
      </div>

      <button
        className="w-full p-1 bg-red-500 text-white text-xs rounded hover:bg-red-600"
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
      color="red" // Assigning a distinct color for this node type
      nodeType="Code"
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}