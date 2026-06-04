import React from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';

export function SlackNode({ data, id }: { data: NodeData; id: string }) {
  return (
    <BaseNode 
      data={data} 
      id={id} 
      color="blue" 
      nodeType="Slack" 
      hasTargetHandle={true}
      hasSourceHandle={true}
    />
  );
}
