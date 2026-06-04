import React from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';

export function TriggerNode({ data, id }: { data: NodeData; id: string }) {
  return (
    <BaseNode 
      data={data} 
      id={id} 
      color="yellow" 
      nodeType="Trigger" 
      hasTargetHandle={false}
      hasSourceHandle={true}
    />
  );
}
