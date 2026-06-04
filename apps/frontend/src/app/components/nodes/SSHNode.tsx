import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * SSHNode component.
 * This node allows executing commands, downloading, and uploading files
 * using the Secure Shell (SSH) protocol on a remote server.
 */
export function SSHNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for SSH connection parameters
  const [host, setHost] = useState(data.config?.host || 'localhost');
  const [port, setPort] = useState(data.config?.port || '22');
  const [username, setUsername] = useState(data.config?.username || 'secureuser');
  const [password, setPassword] = useState(data.config?.password || '');
  const [privateKey, setPrivateKey] = useState(data.config?.privateKey || '');

  // State for the selected SSH operation
  const [operation, setOperation] = useState(data.config?.operation || 'executeCommand'); // 'executeCommand', 'downloadFile', 'uploadFile'
  // State for SSH credential (common to all operations)
  const [credential, setCredential] = useState(data.config?.credential || '');

  // Operation-specific states

  // Execute Command
  const [command, setCommand] = useState(data.config?.command || '');
  const [workingDirectory, setWorkingDirectory] = useState(data.config?.workingDirectory || '');

  // Download File
  const [downloadPath, setDownloadPath] = useState(data.config?.downloadPath || '');
  const [fileProperty, setFileProperty] = useState(data.config?.fileProperty || 'data'); // Name of the output binary property
  const [downloadFileName, setDownloadFileName] = useState(data.config?.downloadFileName || ''); // Optional override

  // Upload File
  const [inputBinaryField, setInputBinaryField] = useState(data.config?.inputBinaryField || 'data');
  const [targetDirectory, setTargetDirectory] = useState(data.config?.targetDirectory || '');
  const [uploadFileName, setUploadFileName] = useState(data.config?.uploadFileName || ''); // Optional override

  /**
   * Saves the current configuration of the SSH node.
   */
  const saveConfig = () => {
    let config: NodeData['config'] = { 
      operation, 
      credential, 
      host, 
      port, 
      username, 
      password, 
      privateKey 
    };

    switch (operation) {
      case 'executeCommand':
        config = { ...config, command, workingDirectory };
        break;
      case 'downloadFile':
        config = { ...config, downloadPath, fileProperty, downloadFileName };
        break;
      case 'uploadFile':
        config = { ...config, inputBinaryField, targetDirectory, uploadFileName };
        break;
    }

    data.config = config;
    setNodes(nodes =>
      nodes.map(node =>
        node.id === id ? { ...node, data: { ...node.data } } : node
      )
    );
  };

  /**
   * Renders operation-specific fields for the SSH node.
   */
  const renderOperationFields = () => {
    switch (operation) {
      case 'executeCommand':
        return (
          <>
            <div>
              <label htmlFor={`command-${id}`} className="block text-xs font-medium mb-1">Command</label>
              <textarea
                id={`command-${id}`}
                value={command}
                onChange={(e) => setCommand(e.target.value)}
                placeholder="e.g., ls -la /var/www"
                rows={5}
                className="w-full p-1 text-xs border rounded font-mono resize-y"
              />
            </div>
            <div>
              <label htmlFor={`workingDirectory-${id}`} className="block text-xs font-medium mb-1">Working Directory (optional)</label>
              <input
                id={`workingDirectory-${id}`}
                type="text"
                value={workingDirectory}
                onChange={(e) => setWorkingDirectory(e.target.value)}
                placeholder="/home/user"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
          </>
        );
      case 'downloadFile':
        return (
          <>
            <div>
              <label htmlFor={`downloadPath-${id}`} className="block text-xs font-medium mb-1">Path to File on Server</label>
              <input
                id={`downloadPath-${id}`}
                type="text"
                value={downloadPath}
                onChange={(e) => setDownloadPath(e.target.value)}
                placeholder="/remote/path/to/my_file.txt"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div>
              <label htmlFor={`fileProperty-${id}`} className="block text-xs font-medium mb-1">File Property (Output)</label>
              <input
                id={`fileProperty-${id}`}
                type="text"
                value={fileProperty}
                onChange={(e) => setFileProperty(e.target.value)}
                placeholder="e.g., 'downloadedFile'"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div>
              <label htmlFor={`downloadFileName-${id}`} className="block text-xs font-medium mb-1">Override File Name (Output, optional)</label>
              <input
                id={`downloadFileName-${id}`}
                type="text"
                value={downloadFileName}
                onChange={(e) => setDownloadFileName(e.target.value)}
                placeholder="e.g., custom_name.pdf"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
          </>
        );
      case 'uploadFile':
        return (
          <>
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
              <p className="text-xs text-gray-500 mt-1">Name of the input field containing the binary file data to upload.</p>
            </div>
            <div>
              <label htmlFor={`targetDirectory-${id}`} className="block text-xs font-medium mb-1">Target Directory on Server</label>
              <input
                id={`targetDirectory-${id}`}
                type="text"
                value={targetDirectory}
                onChange={(e) => setTargetDirectory(e.target.value)}
                placeholder="/remote/upload/folder"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div>
              <label htmlFor={`uploadFileName-${id}`} className="block text-xs font-medium mb-1">Override File Name (Upload, optional)</label>
              <input
                id={`uploadFileName-${id}`}
                type="text"
                value={uploadFileName}
                onChange={(e) => setUploadFileName(e.target.value)}
                placeholder="e.g., new_uploaded_file.zip"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
          </>
        );
      default:
        return <p className="text-xs text-gray-500">Select an operation to configure.</p>;
    }
  };

  /**
   * Defines the content of the configuration panel for the SSH node.
   */
  const configPanel = (
    <div className="space-y-3">
      <div>
        <label htmlFor={`host-${id}`} className="block text-xs font-medium mb-1">Host / IP</label>
        <input
          id={`host-${id}`}
          type="text"
          value={host}
          onChange={(e) => setHost(e.target.value)}
          placeholder="e.g. secure.company.com"
          className="w-full p-1 text-xs border rounded"
        />
      </div>

      <div className="flex gap-2">
        <div className="flex-1">
          <label htmlFor={`username-${id}`} className="block text-xs font-medium mb-1">Username</label>
          <input
            id={`username-${id}`}
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="secureuser"
            className="w-full p-1 text-xs border rounded"
          />
        </div>
        <div className="w-20">
          <label htmlFor={`port-${id}`} className="block text-xs font-medium mb-1">Port</label>
          <input
            id={`port-${id}`}
            type="text"
            value={port}
            onChange={(e) => setPort(e.target.value)}
            placeholder="22"
            className="w-full p-1 text-xs border rounded"
          />
        </div>
      </div>

      <div>
        <label htmlFor={`password-${id}`} className="block text-xs font-medium mb-1">Password</label>
        <input
          id={`password-${id}`}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className="w-full p-1 text-xs border rounded"
        />
      </div>

      <div>
        <label htmlFor={`privateKey-${id}`} className="block text-xs font-medium mb-1">Private Key (Optional)</label>
        <textarea
          id={`privateKey-${id}`}
          value={privateKey}
          onChange={(e) => setPrivateKey(e.target.value)}
          placeholder="-----BEGIN OPENSSH PRIVATE KEY-----"
          rows={3}
          className="w-full p-1 text-xs border rounded font-mono"
        />
      </div>

      <div>
        <label htmlFor={`credential-${id}`} className="block text-xs font-medium mb-1">Credential to connect with</label>
        <select
          id={`credential-${id}`}
          value={credential}
          onChange={(e) => setCredential(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="">-- Select SSH Credential --</option>
          <option value="mySshKey">My SSH Key</option>
          <option value="mySshPassword">My SSH Password</option>
        </select>
      </div>

      <div>
        <label htmlFor={`operation-${id}`} className="block text-xs font-medium mb-1">Operation</label>
        <select
          id={`operation-${id}`}
          value={operation}
          onChange={(e) => setOperation(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="executeCommand">Execute Command</option>
          <option value="downloadFile">Download File</option>
          <option value="uploadFile">Upload File</option>
        </select>
      </div>

      {renderOperationFields()}

      <button
        className="w-full p-1 bg-blue-700 text-white text-xs rounded hover:bg-blue-800"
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
      color="blue" // Distinct color for SSH operations
      nodeType="SSH"
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}
