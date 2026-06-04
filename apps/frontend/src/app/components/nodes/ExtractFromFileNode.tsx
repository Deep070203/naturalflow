import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * ExtractFromFileNode component.
 * This node extracts structured data from various binary file formats (e.g., CSV, PDF, HTML)
 * and converts it into JSON for further processing in the workflow.
 */
export function ExtractFromFileNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for the operation (file format to extract from)
  const [operation, setOperation] = useState(data.config?.operation || 'extractFromCsv');
  // State for the input binary field name
  const [inputBinaryField, setInputBinaryField] = useState(data.config?.inputBinaryField || 'data');
  // State for the destination output field name (only for specific operations)
  const [destinationOutputField, setDestinationOutputField] = useState(data.config?.destinationOutputField || 'extractedData');

  /**
   * Checks if the current operation requires a 'Destination Output Field'.
   */
  const requiresDestinationOutputField = (op: string) => {
    return ['extractFromJson', 'extractFromIcs', 'extractFromTextFile', 'moveFileToBase64String'].includes(op);
  };

  /**
   * Saves the current configuration of the Extract From File node.
   */
  const saveConfig = () => {
    let config: NodeData['config'] = { operation, inputBinaryField };

    if (requiresDestinationOutputField(operation)) {
      config = { ...config, destinationOutputField };
    }

    data.config = config;
    setNodes(nodes =>
      nodes.map(node =>
        node.id === id ? { ...node, data: { ...node.data } } : node
      )
    );
  };

  /**
   * Defines the content of the configuration panel for the Extract From File node.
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
          <option value="extractFromCsv">Extract From CSV</option>
          <option value="extractFromHtml">Extract From HTML</option>
          <option value="extractFromJson">Extract From JSON</option>
          <option value="extractFromIcs">Extract From ICS</option>
          <option value="extractFromOds">Extract From ODS</option>
          <option value="extractFromPdf">Extract From PDF</option>
          <option value="extractFromRtf">Extract From RTF</option>
          <option value="extractFromTextFile">Extract From Text File</option>
          <option value="extractFromXls">Extract From XLS</option>
          <option value="extractFromXlsx">Extract From XLSX</option>
          <option value="moveFileToBase64String">Move File to Base64 String</option>
        </select>
        <p className="text-xs text-gray-500 mt-1">Select the format of the source file to extract data from.</p>
      </div>

      <div>
        <label htmlFor={`inputBinaryField-${id}`} className="block text-xs font-medium mb-1">Input Binary Field</label>
        <input
          id={`inputBinaryField-${id}`}
          type="text"
          value={inputBinaryField}
          onChange={(e) => setInputBinaryField(e.target.value)}
          placeholder="e.g., 'data', 'fileContent'"
          className="w-full p-1 text-xs border rounded"
        />
        <p className="text-xs text-gray-500 mt-1">Name of the field containing the binary file data.</p>
      </div>

      {requiresDestinationOutputField(operation) && (
        <div>
          <label htmlFor={`destinationOutputField-${id}`} className="block text-xs font-medium mb-1">Destination Output Field</label>
          <input
            id={`destinationOutputField-${id}`}
            type="text"
            value={destinationOutputField}
            onChange={(e) => setDestinationOutputField(e.target.value)}
            placeholder="e.g., 'extractedData', 'jsonOutput'"
            className="w-full p-1 text-xs border rounded"
          />
          <p className="text-xs text-gray-500 mt-1">Name of the field in the output that will contain the extracted data.</p>
        </div>
      )}

      <button
        className="w-full p-1 bg-yellow-600 text-white text-xs rounded hover:bg-yellow-700"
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
      color="yellow" // Distinct color for file operations
      nodeType="Extract From File"
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}
