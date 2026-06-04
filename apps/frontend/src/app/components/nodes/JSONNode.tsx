import React from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';

export function JSONNode({ data, id }: { data: NodeData; id: string }) {
  return (
    <BaseNode 
      data={data} 
      id={id} 
      color="amber" 
      nodeType="JSON" 
      hasTargetHandle={true}
      hasSourceHandle={true}
    />
  );
}