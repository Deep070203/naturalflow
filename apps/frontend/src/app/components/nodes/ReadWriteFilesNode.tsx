import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * ReadWriteFilesNode component.
 * This node allows reading files from and writing files to the local disk
 * of the machine running the workflow backend.
 */
export function ReadWriteFilesNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for the selected operation
  const [operation, setOperation] = useState(data.config?.operation || 'readFile'); // 'readFile', 'writeFile'

  // Read File(s) From Disk parameters
  const [fileSelector, setFileSelector] = useState(data.config?.fileSelector || '');
  const [fileExtension, setFileExtension] = useState(data.config?.fileExtension || '');
  const [fileName, setFileName] = useState(data.config?.fileName || '');
  const [mimeType, setMimeType] = useState(data.config?.mimeType || '');
  const [putOutputInField, setPutOutputInField] = useState(data.config?.putOutputInField || 'data');

  // Write File to Disk parameters
  const [filePathAndName, setFilePathAndName] = useState(data.config?.filePathAndName || '');
  const [inputBinaryField, setInputBinaryField] = useState(data.config?.inputBinaryField || 'data');
  const [append, setAppend] = useState(data.config?.append ?? false);

  /**
   * Saves the current configuration of the Read/Write Files node.
   */
  const saveConfig = () => {
    let config: NodeData['config'] = { operation };

    if (operation === 'readFile') {
      config = { ...config, fileSelector, fileExtension, fileName, mimeType, putOutputInField };
    } else { // writeFile
      config = { ...config, filePathAndName, inputBinaryField, append };
    }

    data.config = config;
    setNodes(nodes =>
      nodes.map(node =>
        node.id === id ? { ...node, data: { ...node.data } } : node
      )
    );
  };

  /**
   * Renders operation-specific fields for the Read/Write Files node.
   */
  const renderOperationFields = () => {
    if (operation === 'readFile') {
      return (
        <>
          <div>
            <label htmlFor={`fileSelector-${id}`} className="block text-xs font-medium mb-1">File(s) Selector</label>
            <input
              id={`fileSelector-${id}`}
              type="text"
              value={fileSelector}
              onChange={(e) => setFileSelector(e.target.value)}
              placeholder="e.g., /path/to/file.txt or /path/to/dir/*.csv"
              className="w-full p-1 text-xs border rounded"
            />
            <p className="text-xs text-gray-500 mt-1">Use glob patterns (*, **, ?, []) for multiple files.</p>
          </div>
          <h5 className="text-xs font-medium mt-3">Output Options</h5>
          <div>
            <label htmlFor={`fileExtension-${id}`} className="block text-xs font-medium mb-1">File Extension (Output)</label>
            <input
              id={`fileExtension-${id}`}
              type="text"
              value={fileExtension}
              onChange={(e) => setFileExtension(e.target.value)}
              placeholder="e.g., txt, csv"
              className="w-full p-1 text-xs border rounded"
            />
          </div>
          <div>
            <label htmlFor={`fileName-${id}`} className="block text-xs font-medium mb-1">File Name (Output)</label>
            <input
              id={`fileName-${id}`}
              type="text"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              placeholder="e.g., my_document"
              className="w-full p-1 text-xs border rounded"
            />
          </div>
          <div>
            <label htmlFor={`mimeType-${id}`} className="block text-xs font-medium mb-1">MIME Type (Output)</label>
            <input
              id={`mimeType-${id}`}
              type="text"
              value={mimeType}
              onChange={(e) => setMimeType(e.target.value)}
              placeholder="e.g., text/plain, application/json"
              className="w-full p-1 text-xs border rounded"
            />
          </div>
          <div>
            <label htmlFor={`putOutputInField-${id}`} className="block text-xs font-medium mb-1">Put Output File in Field</label>
            <input
              id={`putOutputInField-${id}`}
              type="text"
              value={putOutputInField}
              onChange={(e) => setPutOutputInField(e.target.value)}
              placeholder="e.g., 'fileData'"
              className="w-full p-1 text-xs border rounded"
            />
          </div>
        </>
      );
    } else { // writeFile
      return (
        <>
          <div>
            <label htmlFor={`filePathAndName-${id}`} className="block text-xs font-medium mb-1">File Path and Name</label>
            <input
              id={`filePathAndName-${id}`}
              type="text"
              value={filePathAndName}
              onChange={(e) => setFilePathAndName(e.target.value)}
              placeholder="e.g., /path/to/output/new_file.txt"
              className="w-full p-1 text-xs border rounded"
            />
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
            <p className="text-xs text-gray-500 mt-1">Name of the field containing the binary file data to write.</p>
          </div>
          <div className="flex items-center">
            <input
              id={`append-${id}`}
              type="checkbox"
              checked={append}
              onChange={(e) => setAppend(e.target.checked)}
              className="mr-2"
            />
            <label htmlFor={`append-${id}`} className="text-xs font-medium">Append (to existing file)</label>
          </div>
        </>
      );
    }
  };

  /**
   * Defines the content of the configuration panel for the Read/Write Files node.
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
          <option value="readFile">Read File(s) From Disk</option>
          <option value="writeFile">Write File to Disk</option>
        </select>
      </div>

      {renderOperationFields()}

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
      color="purple" // Distinct color for file system operations
      nodeType="Read/Write Files from Disk"
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}
