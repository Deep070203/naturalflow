import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * CryptoNode component.
 * This node performs cryptographic operations such as hashing, encryption,
 * decryption, or signing.
 * It requires configuration for the operation, algorithm, and relevant keys.
 */
export function CryptoNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for the cryptographic operation type
  const [operation, setOperation] = useState(data.config?.operation || 'hash');
  // State for the algorithm to use (e.g., 'sha256', 'aes-256-cbc', 'rsa')
  const [algorithm, setAlgorithm] = useState(data.config?.algorithm || 'sha256');
  // State for the input field containing the data to process
  const [inputField, setInputField] = useState(data.config?.inputField || 'payload');
  // State for the output field name
  const [outputField, setOutputField] = useState(data.config?.outputField || 'result');
  // State for the key/secret (for encryption/decryption/signing)
  const [secretKey, setSecretKey] = useState(data.config?.secretKey || '');

  /**
   * Saves the current configuration of the Crypto node.
   */
  const saveConfig = () => {
    data.config = { operation, algorithm, inputField, outputField, secretKey };
    setNodes(nodes =>
      nodes.map(node =>
        node.id === id ? { ...node, data: { ...node.data } } : node
      )
    );
  };

  /**
   * Defines the content of the configuration panel for the Crypto node.
   */
  const configPanel = (
    <div className="space-y-3">
      <div>
        <label htmlFor={`operation-${id}`} className="block text-xs font-medium mb-1">Operation</label>
        <select
          id={`operation-${id}`}
          value={operation}
          onChange={(e) => {
            setOperation(e.target.value);
            // Reset key if switching from operations that don't need it
            if (e.target.value === 'hash') {
                setSecretKey('');
            }
          }}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="hash">Hash</option>
          <option value="encrypt">Encrypt</option>
          <option value="decrypt">Decrypt</option>
          <option value="sign">Sign</option>
          <option value="verify">Verify</option>
        </select>
      </div>

      <div>
        <label htmlFor={`algorithm-${id}`} className="block text-xs font-medium mb-1">Algorithm</label>
        <input
          id={`algorithm-${id}`}
          type="text"
          value={algorithm}
          onChange={(e) => setAlgorithm(e.target.value)}
          placeholder="e.g., sha256, aes-256-cbc"
          className="w-full p-1 text-xs border rounded"
        />
      </div>

      <div>
        <label htmlFor={`inputField-${id}`} className="block text-xs font-medium mb-1">Input Field</label>
        <input
          id={`inputField-${id}`}
          type="text"
          value={inputField}
          onChange={(e) => setInputField(e.target.value)}
          placeholder="e.g., 'dataToEncrypt'"
          className="w-full p-1 text-xs border rounded"
        />
      </div>

      {operation !== 'hash' && ( // Secret key is usually not needed for simple hashing
        <div>
          <label htmlFor={`secretKey-${id}`} className="block text-xs font-medium mb-1">Secret Key/Password</label>
          <input
            id={`secretKey-${id}`}
            type="password"
            value={secretKey}
            onChange={(e) => setSecretKey(e.target.value)}
            placeholder="Enter secret key or password"
            className="w-full p-1 text-xs border rounded"
          />
          <p className="text-xs text-gray-500 mt-1">Required for encryption, decryption, signing, and verification.</p>
        </div>
      )}

      <div>
        <label htmlFor={`outputField-${id}`} className="block text-xs font-medium mb-1">Output Field</label>
        <input
          id={`outputField-${id}`}
          type="text"
          value={outputField}
          onChange={(e) => setOutputField(e.target.value)}
          placeholder="e.g., 'hashedValue', 'encryptedData'"
          className="w-full p-1 text-xs border rounded"
        />
      </div>

      <button
        className="w-full p-1 bg-fuchsia-500 text-white text-xs rounded hover:bg-fuchsia-600"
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
      color="fuchsia" // Assigning a distinct color
      nodeType="Crypto"
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}