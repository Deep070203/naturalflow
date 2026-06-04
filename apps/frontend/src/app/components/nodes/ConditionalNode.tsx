import React from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';

export function ConditionalNode({ data, id }: { data: NodeData; id: string }) {
  return (
    <BaseNode 
      data={data} 
      id={id} 
      color="blue" 
      nodeType="Conditional" 
      hasTargetHandle={true}
      hasSourceHandle={true}
    />
  );
}
