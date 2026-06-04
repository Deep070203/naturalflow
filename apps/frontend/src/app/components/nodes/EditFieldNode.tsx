import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * EditFieldsNode component.
 * This node is used to set or overwrite data within the workflow items.
 * It supports both manual key-value mapping and direct JSON input.
 */
export function EditFieldsNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for the mapping mode: 'manual' or 'json'
  const [mode, setMode] = useState(data.config?.mode || 'manual');
  // State for manual key-value pairs (array of objects { key, value, isExpression })
  const [fieldsToSet, setFieldsToSet] = useState(data.config?.fieldsToSet || [{ key: '', value: '', isExpression: false }]);
  // State for direct JSON input
  const [jsonOutput, setJsonOutput] = useState(data.config?.jsonOutput || '{\n  "newField": "newValue"\n}');

  /**
   * Adds a new empty field row for manual mapping.
   */
  const addField = () => {
    setFieldsToSet([...fieldsToSet, { key: '', value: '', isExpression: false }]);
  };

  /**
   * Updates a specific field's key, value, or expression status.
   */
  const updateField = (index: number, type: 'key' | 'value' | 'isExpression', e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const newFields = [...fieldsToSet];
    if (type === 'isExpression') {
      newFields[index][type] = (e.target as HTMLInputElement).checked;
    } else {
      newFields[index][type] = e.target.value;
    }
    setFieldsToSet(newFields);
  };

  /**
   * Removes a field row from manual mapping.
   */
  const removeField = (index: number) => {
    const newFields = fieldsToSet.filter((_, i) => i !== index);
    setFieldsToSet(newFields);
  };

  /**
   * Saves the current configuration of the Edit Fields node.
   */
  const saveConfig = () => {
    let config: NodeData['config'] = { mode };
    if (mode === 'manual') {
      config = { ...config, fieldsToSet };
    } else { // mode === 'json'
      config = { ...config, jsonOutput };
    }

    data.config = config;
    setNodes(nodes =>
      nodes.map(node =>
        node.id === id ? { ...node, data: { ...node.data } } : node
      )
    );
  };

  /**
   * Defines the content of the configuration panel for the Edit Fields node.
   */
  const configPanel = (
    <div className="space-y-3">
      <div>
        <label htmlFor={`mode-${id}`} className="block text-xs font-medium mb-1">Mode</label>
        <select
          id={`mode-${id}`}
          value={mode}
          onChange={(e) => setMode(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="manual">Manual Mapping</option>
          <option value="json">JSON Output</option>
        </select>
      </div>

      {mode === 'manual' && (
        <div className="space-y-2">
          <label className="block text-xs font-medium">Fields to Set</label>
          {fieldsToSet.map((field, index) => (
            <div key={index} className="flex items-center space-x-2">
              <input
                type="text"
                value={field.key}
                onChange={(e) => updateField(index, 'key', e)}
                placeholder="Field Name"
                className="flex-1 p-1 text-xs border rounded"
                title="Name of the field to set"
              />
              <textarea
                value={field.value}
                onChange={(e) => updateField(index, 'value', e)}
                placeholder="Value or Expression"
                rows={1}
                className="flex-2 p-1 text-xs border rounded resize-y"
              />
              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={field.isExpression}
                  onChange={(e) => updateField(index, 'isExpression', e)}
                  className="mr-1"
                  title="Treat the value as an expression"
                />
                <span className="text-xs">Expr</span>
              </div>
              <button
                onClick={() => removeField(index)}
                className="p-1 text-xs text-red-500 hover:text-red-700"
              >
                ×
              </button>
            </div>
          ))}
          <button
            onClick={addField}
            className="w-full p-1 border border-dashed text-xs rounded hover:bg-gray-100"
          >
            + Add Field
          </button>
        </div>
      )}

      {mode === 'json' && (
        <div>
          <label htmlFor={`jsonOutput-${id}`} className="block text-xs font-medium mb-1">JSON Output</label>
          <textarea
            id={`jsonOutput-${id}`}
            value={jsonOutput}
            onChange={(e) => setJsonOutput(e.target.value)}
            rows={8}
            className="w-full p-1 text-xs border rounded font-mono resize-y"
            placeholder="Enter JSON object here. This will be merged into the item data."
          />
        </div>
      )}

      <button
        className="w-full p-1 bg-slate-500 text-white text-xs rounded hover:bg-slate-600"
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
      color="slate" // Distinct color for data manipulation
      nodeType="Edit Fields (Set)"
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}
