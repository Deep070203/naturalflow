import React from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';

export function FilterNode({ data, id }: { data: NodeData; id: string }) {
  return (
    <BaseNode 
      data={data} 
      id={id} 
      color="blue" 
      nodeType="Filter" 
      hasTargetHandle={true}
      hasSourceHandle={true}
    />
  );
}