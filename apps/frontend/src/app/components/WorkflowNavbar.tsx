'use client';

import React, { useState } from 'react';
import { Share, Play, Lock, History, Upload, TestTube } from 'lucide-react';
import { Button } from './ui/Button';

interface WorkflowNavbarProps {
  onPublish: () => void;
  onTest: () => void;
  onRun: () => void;
  onAccessControl: () => void;
  onVersionHistory: () => void;
  onShare: () => void;
  workflowName?: string;
  policy: string;
  onPolicyChange: (policy: string) => void;
}

export function WorkflowNavbar({
  onPublish,
  onTest,
  onRun,
  onAccessControl,
  onVersionHistory,
  onShare,
  workflowName = 'Untitled Workflow',
  policy,
  onPolicyChange
}: WorkflowNavbarProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(workflowName);

  const handleNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsEditing(false);
  };

  return (
    <div className="bg-white border-b border-gray-200 px-4 py-2 flex items-center justify-between">
      <div className="flex items-center">
        {isEditing ? (
          <form onSubmit={handleNameSubmit} className="flex items-center">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="border border-gray-300 rounded-md px-2 py-1 text-lg font-medium"
              autoFocus
              onBlur={() => setIsEditing(false)}
              title="Workflow name"
            />
            <button type="submit" className="sr-only">Save</button>
          </form>
        ) : (
          <h1 
            className="text-lg font-medium cursor-pointer hover:text-blue-600"
            onClick={() => setIsEditing(true)}
          >
            {name}
          </h1>
        )}
      </div>
      
      <div className="flex items-center space-x-2">
        {/* AI Supervision Policy Selector */}
        <div className="flex items-center space-x-1 border border-gray-200 rounded px-2 bg-gray-50 text-xs">
          <span className="font-semibold text-gray-600">AI Policy:</span>
          <select 
            value={policy}
            onChange={(e) => onPolicyChange(e.target.value)}
            className="bg-transparent border-none text-xs focus:ring-0 cursor-pointer py-1 font-medium text-gray-700 outline-none"
            title="AI Supervision Policy"
          >
            <option value="unsupervised">Unsupervised</option>
            <option value="supervised-read">Supervised (Read-Only)</option>
            <option value="supervised-write">Supervised (Read-Write)</option>
          </select>
        </div>

        <Button 
          size="sm" 
          variant="outline"
          onClick={onTest}
          className="flex items-center"
        >
          <TestTube className="h-4 w-4 mr-1" />
          Test
        </Button>
        
        <Button 
          size="sm" 
          variant="outline"
          onClick={onRun}
          className="flex items-center"
        >
          <Play className="h-4 w-4 mr-1" />
          Run
        </Button>
        
        <Button 
          size="sm" 
          variant="outline"
          onClick={onAccessControl}
          className="flex items-center"
        >
          <Lock className="h-4 w-4 mr-1" />
          Access
        </Button>
        
        <Button 
          size="sm" 
          variant="outline"
          onClick={onVersionHistory}
          className="flex items-center"
        >
          <History className="h-4 w-4 mr-1" />
          Version
        </Button>
        
        <Button 
          size="sm" 
          variant="outline"
          onClick={onShare}
          className="flex items-center"
        >
          <Share className="h-4 w-4 mr-1" />
          Share
        </Button>
        
        <Button 
          size="sm"
          onClick={onPublish}
          className="flex items-center bg-blue-600 hover:bg-blue-700 text-white"
        >
          <Upload className="h-4 w-4 mr-1" />
          Publish
        </Button>
      </div>
    </div>
  );
}