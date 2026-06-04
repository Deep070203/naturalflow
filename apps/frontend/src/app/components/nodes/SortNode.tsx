import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * SortNode component.
 * This node organizes lists of items by sorting them based on specified fields,
 * randomly, or using custom JavaScript code.
 */
export function SortNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for the sort type
  const [sortType, setSortType] = useState(data.config?.sortType || 'simple'); // 'simple', 'random', 'code'

  // States for 'Simple' sort type
  const [fieldsToSortBy, setFieldsToSortBy] = useState(data.config?.fieldsToSortBy || [{ fieldName: '', order: 'ascending' }]);
  const [disableDotNotation, setDisableDotNotation] = useState(data.config?.disableDotNotation ?? false);

  // States for 'Code' sort type
  const [code, setCode] = useState(data.config?.code || '// Example: Sort by "name" field in ascending order\nreturn items.sort((a, b) => a.json.name.localeCompare(b.json.name));');

  /**
   * Adds a new field to sort by for 'Simple' type.
   */
  const addFieldToSortBy = () => {
    setFieldsToSortBy([...fieldsToSortBy, { fieldName: '', order: 'ascending' }]);
  };

  /**
   * Updates a specific field to sort by.
   */
  const updateFieldToSortBy = (index: number, key: 'fieldName' | 'order', value: string) => {
    const newFields = [...fieldsToSortBy];
    newFields[index][key] = value;
    setFieldsToSortBy(newFields);
  };

  /**
   * Removes a field to sort by.
   */
  const removeFieldToSortBy = (index: number) => {
    const newFields = fieldsToSortBy.filter((_, i) => i !== index);
    setFieldsToSortBy(newFields);
  };

  /**
   * Saves the current configuration of the Sort node.
   */
  const saveConfig = () => {
    let config: NodeData['config'] = { sortType };

    if (sortType === 'simple') {
      config = { ...config, fieldsToSortBy, disableDotNotation };
    } else if (sortType === 'code') {
      config = { ...config, code };
    }
    // 'random' has no additional parameters

    data.config = config;
    setNodes(nodes =>
      nodes.map(node =>
        node.id === id ? { ...node, data: { ...node.data } } : node
      )
    );
  };

  /**
   * Renders fields specific to the selected sort type.
   */
  const renderSortTypeFields = () => {
    switch (sortType) {
      case 'simple':
        return (
          <>
            <h5 className="text-xs font-medium mt-3">Fields To Sort By</h5>
            <div className="space-y-2">
              {fieldsToSortBy.map((field, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={field.fieldName}
                    onChange={(e) => updateFieldToSortBy(index, 'fieldName', e.target.value)}
                    placeholder="Field Name"
                    className="flex-1 p-1 text-xs border rounded"
                  />
                  <select
                    value={field.order}
                    onChange={(e) => updateFieldToSortBy(index, 'order', e.target.value)}
                    className="p-1 text-xs border rounded"
                    title="Order of the sort"
                  >
                    <option value="ascending">Ascending</option>
                    <option value="descending">Descending</option>
                  </select>
                  <button
                    onClick={() => removeFieldToSortBy(index)}
                    className="p-1 text-xs text-red-500 hover:text-red-700"
                  >
                    ×
                  </button>
                </div>
              ))}
              <button
                onClick={addFieldToSortBy}
                className="w-full p-1 border border-dashed text-xs rounded hover:bg-gray-100"
              >
                + Add Field To Sort By
              </button>
            </div>
            <div className="flex items-center mt-3">
              <input
                id={`disableDotNotation-${id}`}
                type="checkbox"
                checked={disableDotNotation}
                onChange={(e) => setDisableDotNotation(e.target.checked)}
                className="mr-2"
              />
              <label htmlFor={`disableDotNotation-${id}`} className="text-xs font-medium">Disable Dot Notation</label>
            </div>
          </>
        );
      case 'random':
        return (
          <p className="text-xs text-gray-500">The list of items will be randomly reordered.</p>
        );
      case 'code':
        return (
          <div>
            <label htmlFor={`code-${id}`} className="block text-xs font-medium mb-1">Custom JavaScript Code</label>
            <textarea
              id={`code-${id}`}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              rows={8}
              placeholder="// Write your custom sort logic here. 'items' array is available."
              className="w-full p-1 text-xs border rounded font-mono resize-y"
            />
            <p className="text-xs text-gray-500 mt-1">
              Use `items.sort()` with your custom comparison function.
            </p>
          </div>
        );
      default:
        return null;
    }
  };

  /**
   * Defines the content of the configuration panel for the Sort node.
   */
  const configPanel = (
    <div className="space-y-3">
      <div>
        <label htmlFor={`sortType-${id}`} className="block text-xs font-medium mb-1">Type</label>
        <select
          id={`sortType-${id}`}
          value={sortType}
          onChange={(e) => setSortType(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="simple">Simple</option>
          <option value="random">Random</option>
          <option value="code">Code</option>
        </select>
      </div>

      {renderSortTypeFields()}

      <button
        className="w-full p-1 bg-indigo-500 text-white text-xs rounded hover:bg-indigo-600"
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
      color="indigo" // Distinct color for data organization
      nodeType="Sort"
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}
