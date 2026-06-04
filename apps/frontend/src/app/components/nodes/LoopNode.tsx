import React from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';

export function LoopNode({ data, id }: { data: NodeData; id: string }) {
  return (
    <BaseNode 
      data={data} 
      id={id} 
      color="yellow" 
      nodeType="Loop" 
      hasTargetHandle={true}
      hasSourceHandle={true}
    />
  );
}
