import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * DateTimeNode component.
 * This node allows manipulation and formatting of date and time values.
 * It requires configuration for the operation (e.g., format, add, subtract, get current)
 * and relevant parameters like format strings or time units.
 */
export function DateTimeNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for the date/time operation
  const [operation, setOperation] = useState(data.config?.operation || 'getCurrent');
  // State for the input date/time string (if not 'getCurrent')
  const [inputDateTime, setInputDateTime] = useState(data.config?.inputDateTime || '');
  // State for the desired output format (e.g., 'YYYY-MM-DD HH:mm:ss')
  const [outputFormat, setOutputFormat] = useState(data.config?.outputFormat || 'YYYY-MM-DD HH:mm:ss');
  // State for value to add/subtract (e.g., 5, 10)
  const [value, setValue] = useState(data.config?.value || 0);
  // State for units (e.g., 'days', 'hours', 'minutes')
  const [unit, setUnit] = useState(data.config?.unit || 'days');
  // State for the output field name
  const [outputField, setOutputField] = useState(data.config?.outputField || 'dateTimeResult');

  /**
   * Saves the current configuration of the Date & Time node.
   */
  const saveConfig = () => {
    data.config = { operation, inputDateTime, outputFormat, value, unit, outputField };
    setNodes(nodes =>
      nodes.map(node =>
        node.id === id ? { ...node, data: { ...node.data } } : node
      )
    );
  };

  /**
   * Defines the content of the configuration panel for the Date & Time node.
   */
  const configPanel = (
    <div className="space-y-3">
      <div>
        <label htmlFor={`operation-${id}`} className="block text-xs font-medium mb-1">Operation</label>
        <select
          id={`operation-${id}`}
          value={operation}
          onChange={(e) => setOperation(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="getCurrent">Get Current Date/Time</option>
          <option value="format">Format Date/Time</option>
          <option value="add">Add Time</option>
          <option value="subtract">Subtract Time</option>
          <option value="diff">Calculate Difference</option>
          {/* Add more date/time operations as needed */}
        </select>
      </div>

      {operation !== 'getCurrent' && (
        <div>
          <label htmlFor={`inputDateTime-${id}`} className="block text-xs font-medium mb-1">Input Date/Time</label>
          <input
            id={`inputDateTime-${id}`}
            type="text"
            value={inputDateTime}
            onChange={(e) => setInputDateTime(e.target.value)}
            placeholder="e.g., '2024-07-05 10:30:00' or data field"
            className="w-full p-1 text-xs border rounded"
          />
          <p className="text-xs text-gray-500 mt-1">Can be a static string or a reference to an item field.</p>
        </div>
      )}

      {(operation === 'format' || operation === 'getCurrent') && (
        <div>
          <label htmlFor={`outputFormat-${id}`} className="block text-xs font-medium mb-1">Output Format</label>
          <input
            id={`outputFormat-${id}`}
            type="text"
            value={outputFormat}
            onChange={(e) => setOutputFormat(e.target.value)}
            placeholder="e.g., YYYY-MM-DD HH:mm:ss, ISO8601"
            className="w-full p-1 text-xs border rounded"
          />
          <p className="text-xs text-gray-500 mt-1">Uses standard date formatting tokens (e.g., Moment.js, date-fns).</p>
        </div>
      )}

      {(operation === 'add' || operation === 'subtract') && (
        <div className="flex space-x-2">
          <div className="flex-1">
            <label htmlFor={`value-${id}`} className="block text-xs font-medium mb-1">Value</label>
            <input
              id={`value-${id}`}
              type="number"
              value={value}
              onChange={(e) => setValue(parseFloat(e.target.value) || 0)}
              placeholder="e.g., 5"
              className="w-full p-1 text-xs border rounded"
            />
          </div>
          <div className="flex-1">
            <label htmlFor={`unit-${id}`} className="block text-xs font-medium mb-1">Unit</label>
            <select
              id={`unit-${id}`}
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="w-full p-1 text-xs border rounded"
            >
              <option value="milliseconds">Milliseconds</option>
              <option value="seconds">Seconds</option>
              <option value="minutes">Minutes</option>
              <option value="hours">Hours</option>
              <option value="days">Days</option>
              <option value="weeks">Weeks</option>
              <option value="months">Months</option>
              <option value="years">Years</option>
            </select>
          </div>
        </div>
      )}

      <div>
        <label htmlFor={`outputField-${id}`} className="block text-xs font-medium mb-1">Output Field Name</label>
        <input
          id={`outputField-${id}`}
          type="text"
          value={outputField}
          onChange={(e) => setOutputField(e.target.value)}
          placeholder="e.g., 'formattedDate'"
          className="w-full p-1 text-xs border rounded"
        />
      </div>

      <button
        className="w-full p-1 bg-lime-500 text-white text-xs rounded hover:bg-lime-600"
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
      color="lime" // Assigning a distinct color
      nodeType="Date & Time"
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}