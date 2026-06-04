import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * ConvertToFileNode component.
 * This node transforms structured data (e.g., JSON objects) into a file format
 * (e.g., CSV, JSON, XML, PDF).
 * It requires configuration for the target format and output details.
 */
export function ConvertToFileNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for the target file format
  const [targetFormat, setTargetFormat] = useState(data.config?.targetFormat || 'csv');
  // State for the input field containing the data to convert
  const [inputDataField, setInputDataField] = useState(data.config?.inputDataField || 'items');
  // State for the desired output file name
  const [outputFileName, setOutputFileName] = useState(data.config?.outputFileName || 'output');
  // State for including headers (relevant for CSV)
  const [includeHeaders, setIncludeHeaders] = useState(data.config?.includeHeaders ?? true);
  // State for pretty print (relevant for JSON/XML)
  const [prettyPrint, setPrettyPrint] = useState(data.config?.prettyPrint ?? false);

  /**
   * Saves the current configuration of the Convert to File node.
   */
  const saveConfig = () => {
    data.config = { targetFormat, inputDataField, outputFileName, includeHeaders, prettyPrint };
    setNodes(nodes =>
      nodes.map(node =>
        node.id === id ? { ...node, data: { ...node.data } } : node
      )
    );
  };

  /**
   * Defines the content of the configuration panel for the Convert to File node.
   */
  const configPanel = (
    <div className="space-y-3">
      <div>
        <label htmlFor={`targetFormat-${id}`} className="block text-xs font-medium mb-1">Target File Format</label>
        <select
          id={`targetFormat-${id}`}
          value={targetFormat}
          onChange={(e) => setTargetFormat(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="csv">CSV</option>
          <option value="json">JSON</option>
          <option value="xml">XML</option>
          <option value="pdf">PDF (Basic)</option>
          {/* Add more file formats as your backend supports */}
        </select>
      </div>

      <div>
        <label htmlFor={`inputDataField-${id}`} className="block text-xs font-medium mb-1">Input Data Field</label>
        <input
          id={`inputDataField-${id}`}
          type="text"
          value={inputDataField}
          onChange={(e) => setInputDataField(e.target.value)}
          placeholder="e.g., 'processedData', 'array'"
          className="w-full p-1 text-xs border rounded"
        />
        <p className="text-xs text-gray-500 mt-1">The field from previous node's output containing data to convert.</p>
      </div>

      <div>
        <label htmlFor={`outputFileName-${id}`} className="block text-xs font-medium mb-1">Output File Name</label>
        <input
          id={`outputFileName-${id}`}
          type="text"
          value={outputFileName}
          onChange={(e) => setOutputFileName(e.target.value)}
          placeholder="e.g., my_report"
          className="w-full p-1 text-xs border rounded"
        />
        <p className="text-xs text-gray-500 mt-1">File will be saved as 'my_report.csv', 'my_report.json', etc.</p>
      </div>

      {targetFormat === 'csv' && (
        <div className="flex items-center">
          <input
            id={`includeHeaders-${id}`}
            type="checkbox"
            checked={includeHeaders}
            onChange={(e) => setIncludeHeaders(e.target.checked)}
            className="mr-2"
          />
          <label htmlFor={`includeHeaders-${id}`} className="text-xs font-medium">Include Headers (CSV)</label>
        </div>
      )}

      {(targetFormat === 'json' || targetFormat === 'xml') && (
        <div className="flex items-center">
          <input
            id={`prettyPrint-${id}`}
            type="checkbox"
            checked={prettyPrint}
            onChange={(e) => setPrettyPrint(e.target.checked)}
            className="mr-2"
          />
          <label htmlFor={`prettyPrint-${id}`} className="text-xs font-medium">Pretty Print Output</label>
        </div>
      )}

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
      color="indigo" // Assigning a distinct color
      nodeType="Convert to File"
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}