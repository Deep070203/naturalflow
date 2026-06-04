import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * ExecuteSubworkflowTriggerNode component.
 * This node acts as a trigger for a sub-workflow, activated when called by
 * an 'Execute Sub-workflow' or 'Call n8n Workflow Tool' node in a parent workflow.
 * It defines how the sub-workflow expects its input data.
 */
export function ExecuteSubworkflowTriggerNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for how the sub-workflow expects its input data
  const [inputDataMode, setInputDataMode] = useState(data.config?.inputDataMode || 'acceptAllData'); // 'defineUsingFields', 'defineUsingJson', 'acceptAllData'
  // State for defined input fields (if inputDataMode is 'defineUsingFields')
  const [definedInputFields, setDefinedInputFields] = useState(data.config?.definedInputFields || [{ name: '', type: 'string' }]);
  // State for JSON example (if inputDataMode is 'defineUsingJson')
  const [jsonExample, setJsonExample] = useState(data.config?.jsonExample || '{\n  "key": "value",\n  "count": 123\n}');

  /**
   * Adds a new empty field row for 'Define using fields below' mode.
   */
  const addInputField = () => {
    setDefinedInputFields([...definedInputFields, { name: '', type: 'string' }]);
  };

  /**
   * Updates a specific input field's name or type.
   */
  const updateInputField = (index: number, type: 'name' | 'type', e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const newFields = [...definedInputFields];
    newFields[index][type] = e.target.value;
    setDefinedInputFields(newFields);
  };

  /**
   * Removes an input field row.
   */
  const removeInputField = (index: number) => {
    const newFields = definedInputFields.filter((_, i) => i !== index);
    setDefinedInputFields(newFields);
  };

  /**
   * Saves the current configuration of the Execute Sub-workflow Trigger node.
   */
  const saveConfig = () => {
    let config: NodeData['config'] = { inputDataMode };

    if (inputDataMode === 'defineUsingFields') {
      config = { ...config, definedInputFields };
    } else if (inputDataMode === 'defineUsingJson') {
      config = { ...config, jsonExample };
    }
    // 'acceptAllData' needs no additional config

    data.config = config;
    setNodes(nodes =>
      nodes.map(node =>
        node.id === id ? { ...node, data: { ...node.data } } : node
      )
    );
  };

  /**
   * Defines the content of the configuration panel for the Execute Sub-workflow Trigger node.
   */
  const configPanel = (
    <div className="space-y-3">
      <div>
        <label htmlFor={`inputDataMode-${id}`} className="block text-xs font-medium mb-1">Input Data Mode</label>
        <select
          id={`inputDataMode-${id}`}
          value={inputDataMode}
          onChange={(e) => setInputDataMode(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="acceptAllData">Accept all data</option>
          <option value="defineUsingFields">Define using fields below</option>
          <option value="defineUsingJson">Define using JSON example</option>
        </select>
        <p className="text-xs text-gray-500 mt-1">
          Choose how this sub-workflow expects its input data from the calling workflow.
        </p>
      </div>

      {inputDataMode === 'defineUsingFields' && (
        <>
          <h5 className="text-xs font-medium mt-3">Defined Input Fields</h5>
          <div className="space-y-2">
            {definedInputFields.map((field, index) => (
              <div key={index} className="flex items-center space-x-2">
                <input
                  type="text"
                  value={field.name}
                  onChange={(e) => updateInputField(index, 'name', e)}
                  placeholder="Field Name"
                  className="flex-1 p-1 text-xs border rounded"
                />
                <select
                  value={field.type}
                  onChange={(e) => updateInputField(index, 'type', e)}
                  className="p-1 text-xs border rounded"
                >
                  <option value="string">String</option>
                  <option value="number">Number</option>
                  <option value="boolean">Boolean</option>
                  <option value="object">Object</option>
                  <option value="array">Array</option>
                </select>
                <button
                  onClick={() => removeInputField(index)}
                  className="p-1 text-xs text-red-500 hover:text-red-700"
                >
                  ×
                </button>
              </div>
            ))}
            <button
              onClick={addInputField}
              className="w-full p-1 border border-dashed text-xs rounded hover:bg-gray-100"
            >
              + Add Input Field
            </button>
          </div>
        </>
      )}

      {inputDataMode === 'defineUsingJson' && (
        <div>
          <label htmlFor={`jsonExample-${id}`} className="block text-xs font-medium mb-1">JSON Example</label>
          <textarea
            id={`jsonExample-${id}`}
            value={jsonExample}
            onChange={(e) => setJsonExample(e.target.value)}
            rows={8}
            className="w-full p-1 text-xs border rounded font-mono resize-y"
            placeholder="Enter example JSON structure for expected input"
          />
          <p className="text-xs text-gray-500 mt-1">
            Provide a JSON example to define the expected input structure and types.
          </p>
        </div>
      )}

      <button
        className="w-full p-1 bg-purple-500 text-white text-xs rounded hover:bg-purple-600"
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
      color="purple" // Distinct color for sub-workflow triggers
      nodeType="Execute Sub-workflow Trigger"
      hasTargetHandle={false} // It's a trigger, no incoming connections
      hasSourceHandle={true}  // It initiates a flow
      configPanel={configPanel}
    />
  );
}
