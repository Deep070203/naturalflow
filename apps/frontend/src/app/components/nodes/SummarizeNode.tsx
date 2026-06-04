import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

// Define interface for a single field to summarize
interface FieldToSummarize {
  aggregation: 'append' | 'average' | 'concatenate' | 'count' | 'countUnique' | 'max' | 'min' | 'sum';
  field: string;
  // Specific to 'append' and 'concatenate'
  includeEmptyValues?: boolean;
  separator?: string; // Specific to 'concatenate'
}

/**
 * SummarizeNode component.
 * This node aggregates items similar to pivot tables, allowing various aggregation methods
 * on fields and optional grouping by other fields.
 */
export function SummarizeNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for the fields to summarize
  const [fieldsToSummarize, setFieldsToSummarize] = useState<FieldToSummarize[]>(
    data.config?.fieldsToSummarize || [{ aggregation: 'count', field: '' }]
  );
  // State for fields to split by (group by)
  const [fieldsToSplitBy, setFieldsToSplitBy] = useState(data.config?.fieldsToSplitBy || ''); // Comma-separated

  // Node Options
  const [continueIfFieldNotFound, setContinueIfFieldNotFound] = useState(data.config?.continueIfFieldNotFound ?? false);
  const [disableDotNotation, setDisableDotNotation] = useState(data.config?.disableDotNotation ?? false);
  const [outputFormat, setOutputFormat] = useState(data.config?.outputFormat || 'eachSplitSeparate'); // 'eachSplitSeparate', 'allSplitsSingle'
  const [ignoreItemsWithoutValidFieldsToGroupBy, setIgnoreItemsWithoutValidFieldsToGroupBy] = useState(data.config?.ignoreItemsWithoutValidFieldsToGroupBy ?? false);

  /**
   * Adds a new field to summarize row.
   */
  const addFieldToSummarize = () => {
    setFieldsToSummarize([...fieldsToSummarize, { aggregation: 'count', field: '' }]);
  };

  /**
   * Updates a specific field to summarize row.
   */
  const updateFieldToSummarize = (index: number, key: keyof FieldToSummarize, value: any) => {
    const newFields = [...fieldsToSummarize];
    (newFields[index] as any)[key] = value;
    // Reset specific properties if aggregation changes
    if (key === 'aggregation') {
      if (value !== 'append' && value !== 'concatenate') {
        delete newFields[index].includeEmptyValues;
      }
      if (value !== 'concatenate') {
        delete newFields[index].separator;
      }
    }
    setFieldsToSummarize(newFields);
  };

  /**
   * Removes a field to summarize row.
   */
  const removeFieldToSummarize = (index: number) => {
    const newFields = fieldsToSummarize.filter((_, i) => i !== index);
    setFieldsToSummarize(newFields);
  };

  /**
   * Saves the current configuration of the Summarize node.
   */
  const saveConfig = () => {
    data.config = {
      fieldsToSummarize,
      fieldsToSplitBy,
      continueIfFieldNotFound,
      disableDotNotation,
      outputFormat,
      ignoreItemsWithoutValidFieldsToGroupBy,
    };
    setNodes(nodes =>
      nodes.map(node =>
        node.id === id ? { ...node, data: { ...node.data } } : node
      )
    );
  };

  /**
   * Defines the content of the configuration panel for the Summarize node.
   */
  const configPanel = (
    <div className="space-y-3">
      <h4 className="text-sm font-semibold mb-2">Fields to Summarize</h4>
      <div className="space-y-3">
        {fieldsToSummarize.map((summaryField, index) => (
          <div key={index} className="border p-2 rounded relative bg-gray-50">
            <button
              onClick={() => removeFieldToSummarize(index)}
              className="absolute top-1 right-1 p-0.5 text-xs text-red-500 hover:text-red-700"
            >
              ×
            </button>
            <div className="mb-1">
              <label className="block text-xs font-medium mb-0.5">Aggregation</label>
              <select
                value={summaryField.aggregation}
                onChange={(e) => updateFieldToSummarize(index, 'aggregation', e.target.value as FieldToSummarize['aggregation'])}
                className="w-full p-1 text-xs border rounded"
                title="How to aggregate the field"
              >
                <option value="append">Append</option>
                <option value="average">Average</option>
                <option value="concatenate">Concatenate</option>
                <option value="count">Count</option>
                <option value="countUnique">Count Unique</option>
                <option value="max">Max</option>
                <option value="min">Min</option>
                <option value="sum">Sum</option>
              </select>
            </div>
            <div className="mb-1">
              <label className="block text-xs font-medium mb-0.5">Field</label>
              <input
                type="text"
                value={summaryField.field}
                onChange={(e) => updateFieldToSummarize(index, 'field', e.target.value)}
                placeholder="e.g., 'value', 'price'"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            {(summaryField.aggregation === 'append' || summaryField.aggregation === 'concatenate') && (
              <div className="flex items-center mt-1">
                <input
                  type="checkbox"
                  checked={summaryField.includeEmptyValues || false}
                  onChange={(e) => updateFieldToSummarize(index, 'includeEmptyValues', e.target.checked)}
                  className="mr-2"
                  title="Include items where the field to summarize is empty"
                />
                <label className="text-xs font-medium">Include Empty Values</label>
              </div>
            )}
            {summaryField.aggregation === 'concatenate' && (
              <div className="mt-1">
                <label className="block text-xs font-medium mb-0.5">Separator</label>
                <input
                  type="text"
                  value={summaryField.separator || ''}
                  onChange={(e) => updateFieldToSummarize(index, 'separator', e.target.value)}
                  placeholder="e.g., ', ', ' - '"
                  className="w-full p-1 text-xs border rounded"
                />
              </div>
            )}
          </div>
        ))}
        <button
          onClick={addFieldToSummarize}
          className="w-full p-1 border border-dashed text-xs rounded hover:bg-gray-100"
        >
          + Add Field To Summarize
        </button>
      </div>

      <div className="mt-4">
        <label htmlFor={`fieldsToSplitBy-${id}`} className="block text-xs font-medium mb-1">Fields to Split By (comma-separated)</label>
        <input
          id={`fieldsToSplitBy-${id}`}
          type="text"
          value={fieldsToSplitBy}
          onChange={(e) => setFieldsToSplitBy(e.target.value)}
          placeholder="e.g., 'category, region'"
          className="w-full p-1 text-xs border rounded"
        />
        <p className="text-xs text-gray-500 mt-1">Similar to SQL &quot;GROUP BY&quot;.</p>
      </div>

      <hr className="my-2 border-gray-200" />
      <h4 className="text-sm font-semibold">Node Options</h4>

      <div className="flex items-center">
        <input
          id={`continueIfFieldNotFound-${id}`}
          type="checkbox"
          checked={continueIfFieldNotFound}
          onChange={(e) => setContinueIfFieldNotFound(e.target.checked)}
          className="mr-2"
        />
        <label htmlFor={`continueIfFieldNotFound-${id}`} className="text-xs font-medium">Continue if Field Not Found</label>
      </div>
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
        <label htmlFor={`outputFormat-${id}`} className="block text-xs font-medium mb-1">Output Format</label>
        <select
          id={`outputFormat-${id}`}
          value={outputFormat}
          onChange={(e) => setOutputFormat(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="eachSplitSeparate">Each Split in a Separate Item</option>
          <option value="allSplitsSingle">All Splits in a Single Item</option>
        </select>
      </div>

      <div className="flex items-center">
        <input
          id={`ignoreItemsWithoutValidFieldsToGroupBy-${id}`}
          type="checkbox"
          checked={ignoreItemsWithoutValidFieldsToGroupBy}
          onChange={(e) => setIgnoreItemsWithoutValidFieldsToGroupBy(e.target.checked)}
          className="mr-2"
        />
        <label htmlFor={`ignoreItemsWithoutValidFieldsToGroupBy-${id}`} className="text-xs font-medium">Ignore items without valid fields to group by</label>
      </div>

      <button
        className="w-full p-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600"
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
      color="blue" // Distinct color for data aggregation
      nodeType="Summarize"
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}
