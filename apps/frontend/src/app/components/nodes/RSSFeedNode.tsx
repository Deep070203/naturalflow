import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';
import { RssIcon } from 'lucide-react';

export function RSSFeedNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  const [feedUrl, setFeedUrl] = useState(data.config?.feedUrl || '');
  const [itemLimit, setItemLimit] = useState(data.config?.itemLimit || 10);
  
  const saveConfig = () => {
    // Save configuration to node data
    data.config = { feedUrl, itemLimit };
    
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
        <label className="block text-xs font-medium mb-1">RSS Feed URL</label>
        <input 
          type="text"
          value={feedUrl}
          onChange={(e) => setFeedUrl(e.target.value)}
          placeholder="https://example.com/feed.xml"
          className="w-full p-1 text-xs border rounded"
        />
      </div>
      
      <div>
        <label className="block text-xs font-medium mb-1">Item Limit</label>
        <input 
          type="number"
          value={itemLimit}
          onChange={(e) => setItemLimit(parseInt(e.target.value) || 10)}
          min="1"
          max="50"
          className="w-full p-1 text-xs border rounded"
          title='Maximum number of feed items to fetch'
        />
      </div>
      
      <button 
        className="w-full p-1 bg-green-500 text-white text-xs rounded hover:bg-green-600"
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
      color="green" 
      nodeType="RSS Feed" 
      icon={<RssIcon />}
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}
