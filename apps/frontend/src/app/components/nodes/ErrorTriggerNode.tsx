import React from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';

/**
 * ErrorTriggerNode component.
 * This node initiates a workflow when another linked workflow fails.
 * It does not have configurable parameters directly on the node itself,
 * as its behavior is primarily configured by linking it in the "Error workflow"
 * settings of other workflows.
 */
export function ErrorTriggerNode({ data, id }: { data: NodeData; id: string }) {
  // As per the guide, the Error Trigger node itself has no direct parameters
  // configured within its panel. Its function is determined by its usage
  // as an "Error workflow" in other workflows' settings.
  const configPanel = (
    <div className="p-3 text-xs text-gray-700">
      <p className="mb-2">This node triggers when another workflow fails.</p>
      <p className="mb-2">To use it, create this workflow and then select it as the &quot;Error workflow&quot; in the settings of other workflows.</p>
      <p className="font-semibold">No direct configuration is needed on this node.</p>
    </div>
  );

  return (
    <BaseNode
      data={data}
      id={id}
      color="red" // Distinct color for error handling
      nodeType="Error Trigger"
      hasTargetHandle={false} // It's a trigger, no incoming connections
      hasSourceHandle={true}  // It initiates a flow
      configPanel={configPanel} // Providing an informational panel
    />
  );
}