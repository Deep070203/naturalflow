import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';

export function APINode({ data, id }: { data: NodeData; id: string }) {
  const [method, setMethod] = useState(data.config?.method || 'GET');
  const [url, setUrl] = useState(data.config?.url || '');
  const [headers, setHeaders] = useState(data.config?.headers || '');
  const [body, setBody] = useState(data.config?.body || '');
  
  const configPanel = (
    <div className="space-y-3">
      <div>
        <label className="block text-xs font-medium mb-1">Method</label>
        <select 
          value={method}
          onChange={(e) => setMethod(e.target.value)}
          className="w-full p-1 text-xs border rounded"
          title='HTTP method to use for the request'
        >
          <option value="GET">GET</option>
          <option value="POST">POST</option>
          <option value="PUT">PUT</option>
          <option value="DELETE">DELETE</option>
          <option value="PATCH">PATCH</option>
        </select>
      </div>
      
      <div>
        <label className="block text-xs font-medium mb-1">URL</label>
        <input 
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://api.example.com/data"
          className="w-full p-1 text-xs border rounded"
        />
      </div>
      
      <div>
        <label className="block text-xs font-medium mb-1">Headers (JSON)</label>
        <textarea
          value={headers}
          onChange={(e) => setHeaders(e.target.value)}
          placeholder='{"Content-Type": "application/json"}'
          className="w-full p-1 text-xs border rounded h-16"
        />
      </div>
      
      {(method === 'POST' || method === 'PUT' || method === 'PATCH') && (
        <div>
          <label className="block text-xs font-medium mb-1">Body (JSON)</label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder='{"key": "value"}'
            className="w-full p-1 text-xs border rounded h-16"
          />
        </div>
      )}
      
      <button 
        className="w-full p-1 bg-purple-500 text-white text-xs rounded hover:bg-purple-600"
        onClick={() => {
          // Save configuration to node data
          data.config = { method, url, headers, body };
        }}
      >
        Save Configuration
      </button>
    </div>
  );
  
  return (
    <BaseNode 
      data={data} 
      id={id} 
      color="purple" 
      nodeType="API" 
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}