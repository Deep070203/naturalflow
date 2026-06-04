import React from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';

export function TransformNode({ data, id }: { data: NodeData; id: string }) {
  return (
    <BaseNode 
      data={data} 
      id={id} 
      color="green" 
      nodeType="Transform" 
      hasTargetHandle={true}
      hasSourceHandle={true}
    />
  );
}
