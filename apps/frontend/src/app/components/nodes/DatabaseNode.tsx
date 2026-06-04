import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

export function DatabaseNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  const [operation, setOperation] = useState(data.config?.operation || 'query');
  const [connectionString, setConnectionString] = useState(data.config?.connectionString || '');
  const [query, setQuery] = useState(data.config?.query || '');
  
  const saveConfig = () => {
    // Save configuration to node data
    data.config = { operation, connectionString, query };
    
    // Update the node in ReactFlow
    setNodes(nodes => 
      nodes.map(node => 
        node.id === id ? { ...node, data: { ...node.data } } : node
      )
    );
  };
  
  const configPanel = (
    <div className="space-y-3">
      <div>
        <label className="block text-xs font-medium mb-1">Operation</label>
        <select 
          value={operation}
          onChange={(e) => setOperation(e.target.value)}
          className="w-full p-1 text-xs border rounded"
          title='Database operation to perform'
        >
          <option value="query">Query</option>
          <option value="insert">Insert</option>
          <option value="update">Update</option>
          <option value="delete">Delete</option>
        </select>
      </div>
      
      <div>
        <label className="block text-xs font-medium mb-1">Connection String</label>
        <input 
          type="text"
          value={connectionString}
          onChange={(e) => setConnectionString(e.target.value)}
          placeholder="postgres://user:password@localhost:5432/db"
          className="w-full p-1 text-xs border rounded"
        />
      </div>
      
      <div>
        <label className="block text-xs font-medium mb-1">SQL Query</label>
        <textarea
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="SELECT * FROM users WHERE id = $1"
          className="w-full p-1 text-xs border rounded h-16"
        />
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
      color="blue" 
      nodeType="Database" 
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}
