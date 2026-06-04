import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * SplitOutNode component.
 * This node separates a single data item containing a list into multiple individual items,
 * allowing further processing of each item separately.
 */
export function SplitOutNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for the field containing the list to split out
  const [fieldToSplitOut, setFieldToSplitOut] = useState(data.config?.fieldToSplitOut || '');
  // State for how to include other fields
  const [includeOtherFields, setIncludeOtherFields] = useState(data.config?.includeOtherFields || 'noOtherFields'); // 'noOtherFields', 'allOtherFields', 'selectedOtherFields'
  // State for selected fields to include (if includeOtherFields is 'selectedOtherFields')
  const [fieldsToInclude, setFieldsToInclude] = useState(data.config?.fieldsToInclude || ''); // Comma-separated
  // Node Options
  const [disableDotNotation, setDisableDotNotation] = useState(data.config?.disableDotNotation ?? false);
  const [destinationFieldName, setDestinationFieldName] = useState(data.config?.destinationFieldName || 'data');
  const [includeBinary, setIncludeBinary] = useState(data.config?.includeBinary ?? true);

  /**
   * Saves the current configuration of the Split Out node.
   */
  const saveConfig = () => {
    let config: NodeData['config'] = {
      fieldToSplitOut,
      includeOtherFields,
      disableDotNotation,
      destinationFieldName,
      includeBinary,
    };

    if (includeOtherFields === 'selectedOtherFields') {
      config = { ...config, fieldsToInclude };
    }

    data.config = config;
    setNodes(nodes =>
      nodes.map(node =>
        node.id === id ? { ...node, data: { ...node.data } } : node
      )
    );
  };

  /**
   * Defines the content of the configuration panel for the Split Out node.
   */
  const configPanel = (
    <div className="space-y-3">
      <div>
        <label htmlFor={`fieldToSplitOut-${id}`} className="block text-xs font-medium mb-1">Field to Split Out</label>
        <input
          id={`fieldToSplitOut-${id}`}
          type="text"
          value={fieldToSplitOut}
          onChange={(e) => setFieldToSplitOut(e.target.value)}
          placeholder="e.g., 'items', 'customers'"
          className="w-full p-1 text-xs border rounded"
        />
        <p className="text-xs text-gray-500 mt-1">The field containing the list you want to separate into individual items.</p>
      </div>

      <div>
        <label htmlFor={`includeOtherFields-${id}`} className="block text-xs font-medium mb-1">Include Other Fields</label>
        <select
          id={`includeOtherFields-${id}`}
          value={includeOtherFields}
          onChange={(e) => setIncludeOtherFields(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="noOtherFields">No Other Fields</option>
          <option value="allOtherFields">All Other Fields</option>
          <option value="selectedOtherFields">Selected Other Fields</option>
        </select>
        <p className="text-xs text-gray-500 mt-1">Whether to include other fields from the input data with each new item.</p>
      </div>

      {includeOtherFields === 'selectedOtherFields' && (
        <div>
          <label htmlFor={`fieldsToInclude-${id}`} className="block text-xs font-medium mb-1">Fields to Include (comma-separated)</label>
          <input
            id={`fieldsToInclude-${id}`}
            type="text"
            value={fieldsToInclude}
            onChange={(e) => setFieldsToInclude(e.target.value)}
            placeholder="e.g., 'metadata.workflowId, originalSource'"
            className="w-full p-1 text-xs border rounded"
          />
        </div>
      )}

      <hr className="my-2 border-gray-200" />
      <h4 className="text-sm font-medium">Node Options</h4>

      <div className="flex items-center">
        <input
          id={`disableDotNotation-${id}`}
          type="checkbox"
          checked={disableDotNotation}
          onChange={(e) => setDisableDotNotation(e.target.checked)}
          className="mr-2"
        />
        <label htmlFor={`disableDotNotation-${id}`} className="text-xs font-medium">Disable Dot Notation</label>
      </div>

      <div>
        <label htmlFor={`destinationFieldName-${id}`} className="block text-xs font-medium mb-1">Destination Field Name</label>
        <input
          id={`destinationFieldName-${id}`}
          type="text"
          value={destinationFieldName}
          onChange={(e) => setDestinationFieldName(e.target.value)}
          placeholder="e.g., 'itemData'"
          className="w-full p-1 text-xs border rounded"
        />
        <p className="text-xs text-gray-500 mt-1">The field in the output where the split field contents should go.</p>
      </div>

      <div className="flex items-center">
        <input
          id={`includeBinary-${id}`}
          type="checkbox"
          checked={includeBinary}
          onChange={(e) => setIncludeBinary(e.target.checked)}
          className="mr-2"
        />
        <label htmlFor={`includeBinary-${id}`} className="text-xs font-medium">Include Binary Data</label>
      </div>

      <button
        className="w-full p-1 bg-yellow-500 text-white text-xs rounded hover:bg-yellow-600"
        onClick={saveConfig}
      >
        Save Configuration
      </button>
    </div>
  );

  return (
    <BaseNode
      data={data}
      id={id}
      color="yellow" // Distinct color for data transformation
      nodeType="Split Out"
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}
