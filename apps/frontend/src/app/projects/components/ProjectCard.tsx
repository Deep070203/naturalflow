'use client';

import React from 'react';

interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  workflowCount: number;
}

interface ProjectCardProps {
  project: Project;
  onOpen: () => void;
}

export function ProjectCard({ project, onOpen }: ProjectCardProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div
      onClick={onOpen}
      className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md cursor-pointer transition-shadow min-h-[200px] flex flex-col"
    >
      <div className="flex-1">
        <div className="flex items-start justify-between mb-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">
              {project.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="text-xs text-gray-500">
            {formatDate(project.updatedAt)}
          </div>
        </div>
        
        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-1">
          {project.name}
        </h3>
        
        <p className="text-sm text-gray-600 mb-4 line-clamp-2">
          {project.description || 'No description provided'}
        </p>
      </div>
      
      <div className="flex items-center justify-between text-xs text-gray-500 pt-3 border-t border-gray-100">
        <span>{project.workflowCount || 0} workflows</span>
        <span>Updated {formatDate(project.updatedAt)}</span>
      </div>
    </div>
  );
}