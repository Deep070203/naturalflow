import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * CompressionNode component.
 * This node compresses or decompresses data/files.
 * It requires configuration for the operation type (compress/decompress),
 * the compression algorithm, and input/output fields/paths.
 */
export function CompressionNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for the operation type (compress or decompress)
  const [operationType, setOperationType] = useState(data.config?.operationType || 'compress');
  // State for the compression algorithm (e.g., 'zip', 'gzip', 'brotli')
  const [algorithm, setAlgorithm] = useState(data.config?.algorithm || 'zip');
  // State for the input field/path containing the data to process
  const [inputField, setInputField] = useState(data.config?.inputField || 'data');
  // State for the output field/path where the processed data will be stored
  const [outputField, setOutputField] = useState(data.config?.outputField || 'compressedData');

  /**
   * Saves the current configuration of the Compression node.
   */
  const saveConfig = () => {
    data.config = { operationType, algorithm, inputField, outputField };
    setNodes(nodes =>
      nodes.map(node =>
        node.id === id ? { ...node, data: { ...node.data } } : node
      )
    );
  };

  /**
   * Defines the content of the configuration panel for the Compression node.
   */
  const configPanel = (
    <div className="space-y-3">
      <div>
        <label htmlFor={`operationType-${id}`} className="block text-xs font-medium mb-1">Operation</label>
        <select
          id={`operationType-${id}`}
          value={operationType}
          onChange={(e) => setOperationType(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="compress">Compress</option>
          <option value="decompress">Decompress</option>
        </select>
      </div>

      <div>
        <label htmlFor={`algorithm-${id}`} className="block text-xs font-medium mb-1">Algorithm</label>
        <select
          id={`algorithm-${id}`}
          value={algorithm}
          onChange={(e) => setAlgorithm(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="zip">ZIP</option>
          <option value="gzip">GZIP</option>
          <option value="brotli">Brotli</option>
          {/* Add more algorithms as your backend supports */}
        </select>
      </div>

      <div>
        <label htmlFor={`inputField-${id}`} className="block text-xs font-medium mb-1">Input Field/Path</label>
        <input
          id={`inputField-${id}`}
          type="text"
          value={inputField}
          onChange={(e) => setInputField(e.target.value)}
          placeholder="e.g., 'fileContent', 'filePath'"
          className="w-full p-1 text-xs border rounded"
        />
      </div>

      <div>
        <label htmlFor={`outputField-${id}`} className="block text-xs font-medium mb-1">Output Field/Path</label>
        <input
          id={`outputField-${id}`}
          type="text"
          value={outputField}
          onChange={(e) => setOutputField(e.target.value)}
          placeholder="e.g., 'compressedFile', 'outputPath'"
          className="w-full p-1 text-xs border rounded"
        />
      </div>

      <button
        className="w-full p-1 bg-cyan-500 text-white text-xs rounded hover:bg-cyan-600"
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
      color="cyan" // Assigning a distinct color
      nodeType="Compression"
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}