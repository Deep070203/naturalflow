import React from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';

export function DelayNode({ data, id }: { data: NodeData; id: string }) {
  return (
    <BaseNode 
      data={data} 
      id={id} 
      color="red" 
      nodeType="Delay" 
      hasTargetHandle={true}
      hasSourceHandle={true}
    />
  );
}
