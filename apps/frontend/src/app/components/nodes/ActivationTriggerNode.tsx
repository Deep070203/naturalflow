import React from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';

/**
 * ActivationTriggerNode component.
 * This node typically represents the starting point of a workflow.
 * It does not require a specific configuration panel as its primary role
 * is to initiate the flow.
 */
export function ActivationTriggerNode({ data, id }: { data: NodeData; id: string }) {
  // Activation Trigger nodes usually don't have specific configurable properties
  // beyond their label and description, which are handled by BaseNode.
  // Therefore, no configPanel is passed to BaseNode.

  return (
    <BaseNode
      data={data}
      id={id}
      color="blue" // Assigning a distinct color for this node type
      nodeType="Activation Trigger"
      hasTargetHandle={false} // Activation triggers typically don't have incoming connections
      hasSourceHandle={true}  // They initiate a flow, so they have outgoing connections
      // configPanel is omitted as there's no specific configuration needed for this trigger
    />
  );
}