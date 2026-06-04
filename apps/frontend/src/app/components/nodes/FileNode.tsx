import React from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';

export function FileNode({ data, id }: { data: NodeData; id: string }) {
  return (
    <BaseNode 
      data={data} 
      id={id} 
      color="teal" 
      nodeType="File" 
      hasTargetHandle={true}
      hasSourceHandle={true}
    />
  );
}