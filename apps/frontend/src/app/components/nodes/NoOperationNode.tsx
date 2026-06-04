import React from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';

/**
 * NoOperationNode component.
 * This node performs no operation. Its purpose is purely for visual clarity
 * in the workflow, helping to indicate a pause or a specific point in the flow.
 * It does not require a configuration panel.
 */
export function NoOperationNode({ data, id }: { data: NodeData; id: string }) {
  // This node intentionally has no configurable parameters.
  // Its configPanel is a simple informational message.
  const configPanel = (
    <div className="p-3 text-xs text-gray-700">
      <p className="mb-2">This node performs no operation.</p>
      <p className="mb-2">It is used to make your workflow easier to read and understand, by visually marking a point in the data flow.</p>
      <p className="font-semibold">No configuration is needed for this node.</p>
    </div>
  );

  return (
    <BaseNode
      data={data}
      id={id}
      color="gray" // Neutral color for a "do nothing" node
      nodeType="No Operation, do nothing"
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}
