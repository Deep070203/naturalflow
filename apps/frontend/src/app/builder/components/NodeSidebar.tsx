'use client';

import React, { useState } from 'react';
import { nodeCategories, NodeCategory, NodeDefinition } from '../nodeConfig';

interface NodeSidebarProps {
  selectedNode: string | null;
  onSaveWorkflow: () => void;
  onDeleteNode: () => void;
}

export function NodeSidebar({ selectedNode, onSaveWorkflow, onDeleteNode }: NodeSidebarProps) {
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(['triggers']));

  const toggleCategory = (categoryId: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(categoryId)) {
      newExpanded.delete(categoryId);
    } else {
      newExpanded.add(categoryId);
    }
    setExpandedCategories(newExpanded);
  };

  const renderNode = (node: NodeDefinition) => (
    <div
      key={node.type}
      className={`p-2 bg-white border rounded-md cursor-move transition-colors flex items-center border-gray-500 hover:bg-gray-50`}
      draggable
      onDragStart={(event) => event.dataTransfer.setData('application/reactflow', node.type)}
    >
      <div className={`w-4 h-4 rounded-sm mr-2 ${node.color}`}></div>
      <span className="text-sm">{node.label}</span>
    </div>
  );

  const renderCategory = (category: NodeCategory) => {
    const isExpanded = expandedCategories.has(category.id);
    
    return (
      <div key={category.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-3">
        <button
          onClick={() => toggleCategory(category.id)}
          className="w-full text-left"
        >
          <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center justify-between">
            <div className="flex items-center">
              <span className={`w-4 h-4 rounded-full mr-2 ${category.color}`}></span>
              {category.name}
            </div>
            <span className={`transform transition-transform ${isExpanded ? 'rotate-90' : ''}`}>
              ▶
            </span>
          </h3>
        </button>
        
        {isExpanded && (
          <div className="space-y-2">
            {category.nodes.map(renderNode)}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="w-72 bg-gray-50 border-r border-gray-200 flex flex-col h-full">
      <div className="p-4 border-b border-gray-200 bg-white">
        <h2 className="text-lg font-bold text-gray-800">Workflow Nodes</h2>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {nodeCategories.map(renderCategory)}
      </div>
      
      <div className="p-4 border-t border-gray-200 bg-white">
        <button
          className="w-full p-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md transition-colors font-medium"
          onClick={onSaveWorkflow}
        >
          Save Workflow
        </button>
        
        {selectedNode && (
          <div className="mt-3">
            <button
              className="w-full p-2 bg-red-500 hover:bg-red-600 text-white rounded-md transition-colors font-medium"
              onClick={onDeleteNode}
            >
              Delete Selected Node
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
