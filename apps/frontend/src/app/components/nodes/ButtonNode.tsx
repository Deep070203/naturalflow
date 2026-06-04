import React from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';

export function ButtonNode({ data, id }: { data: NodeData; id: string }) {
  return (
    <BaseNode 
      data={data} 
      id={id} 
      color="red" 
      nodeType="Button" 
      hasTargetHandle={true}
      hasSourceHandle={true}
    />
  );
}
