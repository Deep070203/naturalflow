import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * FTPNode component.
 * This node provides functionality to interact with FTP/SFTP servers,
 * including deleting, downloading, listing, renaming, and uploading files.
 */
export function FTPNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for the selected operation
  const [operation, setOperation] = useState(data.config?.operation || 'list');
  // State for the FTP/SFTP credential (placeholder)
  const [credential, setCredential] = useState(data.config?.credential || '');

  // Operation-specific states
  // Delete, Download, List, Rename, Upload
  const [path, setPath] = useState(data.config?.path || ''); // Common for many operations
  const [recursive, setRecursive] = useState(data.config?.recursive ?? false); // For List, Delete
  const [folder, setFolder] = useState(data.config?.folder ?? false); // For Delete

  // Download specific
  const [outputBinaryField, setOutputBinaryField] = useState(data.config?.outputBinaryField || 'file');

  // Rename specific
  const [oldPath, setOldPath] = useState(data.config?.oldPath || '');
  const [newPath, setNewPath] = useState(data.config?.newPath || '');
  const [createDirectories, setCreateDirectories] = useState(data.config?.createDirectories ?? false);

  // Upload specific
  const [binaryFile, setBinaryFile] = useState(data.config?.binaryFile ?? true);
  const [inputBinaryField, setInputBinaryField] = useState(data.config?.inputBinaryField || 'data');
  const [fileContent, setFileContent] = useState(data.config?.fileContent || '');

  /**
   * Saves the current configuration of the FTP node.
   */
  const saveConfig = () => {
    let config: NodeData['config'] = { operation, credential };

    switch (operation) {
      case 'delete':
        config = { ...config, path, folder, recursive };
        break;
      case 'download':
        config = { ...config, path, outputBinaryField };
        break;
      case 'list':
        config = { ...config, path, recursive };
        break;
      case 'rename':
        config = { ...config, oldPath, newPath, createDirectories };
        break;
      case 'upload':
        config = { ...config, path, binaryFile };
        if (binaryFile) {
          config = { ...config, inputBinaryField };
        } else {
          config = { ...config, fileContent };
        }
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
   * Renders operation-specific fields for the FTP node.
   */
  const renderOperationFields = () => {
    switch (operation) {
      case 'delete':
        return (
          <>
            <div>
              <label htmlFor={`path-${id}`} className="block text-xs font-medium mb-1">Path</label>
              <input
                id={`path-${id}`}
                type="text"
                value={path}
                onChange={(e) => setPath(e.target.value)}
                placeholder="/remote/path/file.txt or /remote/folder"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div className="flex items-center">
              <input
                id={`folder-${id}`}
                type="checkbox"
                checked={folder}
                onChange={(e) => setFolder(e.target.checked)}
                className="mr-2"
              />
              <label htmlFor={`folder-${id}`} className="text-xs font-medium">Folder (Allow deleting folders)</label>
            </div>
            {folder && (
              <div className="flex items-center ml-4">
                <input
                  id={`recursive-${id}`}
                  type="checkbox"
                  checked={recursive}
                  onChange={(e) => setRecursive(e.target.checked)}
                  className="mr-2"
                />
                <label htmlFor={`recursive-${id}`} className="text-xs font-medium">Recursive (Delete contents of folder)</label>
              </div>
            )}
          </>
        );
      case 'download':
        return (
          <>
            <div>
              <label htmlFor={`path-${id}`} className="block text-xs font-medium mb-1">Path</label>
              <input
                id={`path-${id}`}
                type="text"
                value={path}
                onChange={(e) => setPath(e.target.value)}
                placeholder="/remote/path/file.txt"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div>
              <label htmlFor={`outputBinaryField-${id}`} className="block text-xs font-medium mb-1">Put Output File in Field</label>
              <input
                id={`outputBinaryField-${id}`}
                type="text"
                value={outputBinaryField}
                onChange={(e) => setOutputBinaryField(e.target.value)}
                placeholder="e.g., 'downloadedFile'"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
          </>
        );
      case 'list':
        return (
          <>
            <div>
              <label htmlFor={`path-${id}`} className="block text-xs font-medium mb-1">Path</label>
              <input
                id={`path-${id}`}
                type="text"
                value={path}
                onChange={(e) => setPath(e.target.value)}
                placeholder="/remote/folder"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div className="flex items-center">
              <input
                id={`recursive-${id}`}
                type="checkbox"
                checked={recursive}
                onChange={(e) => setRecursive(e.target.checked)}
                className="mr-2"
              />
              <label htmlFor={`recursive-${id}`} className="text-xs font-medium">Recursive (List subdirectories)</label>
            </div>
          </>
        );
      case 'rename':
        return (
          <>
            <div>
              <label htmlFor={`oldPath-${id}`} className="block text-xs font-medium mb-1">Old Path</label>
              <input
                id={`oldPath-${id}`}
                type="text"
                value={oldPath}
                onChange={(e) => setOldPath(e.target.value)}
                placeholder="/remote/old_name.txt"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div>
              <label htmlFor={`newPath-${id}`} className="block text-xs font-medium mb-1">New Path</label>
              <input
                id={`newPath-${id}`}
                type="text"
                value={newPath}
                onChange={(e) => setNewPath(e.target.value)}
                placeholder="/remote/new_name.txt"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div className="flex items-center">
              <input
                id={`createDirectories-${id}`}
                type="checkbox"
                checked={createDirectories}
                onChange={(e) => setCreateDirectories(e.target.checked)}
                className="mr-2"
              />
              <label htmlFor={`createDirectories-${id}`} className="text-xs font-medium">Create Directories (Recursively)</label>
            </div>
          </>
        );
      case 'upload':
        return (
          <>
            <div>
              <label htmlFor={`path-${id}`} className="block text-xs font-medium mb-1">Path</label>
              <input
                id={`path-${id}`}
                type="text"
                value={path}
                onChange={(e) => setPath(e.target.value)}
                placeholder="/remote/destination/file.txt"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div className="flex items-center">
              <input
                id={`binaryFile-${id}`}
                type="checkbox"
                checked={binaryFile}
                onChange={(e) => setBinaryFile(e.target.checked)}
                className="mr-2"
              />
              <label htmlFor={`binaryFile-${id}`} className="text-xs font-medium">Upload Binary File</label>
            </div>
            {binaryFile ? (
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
              </div>
            ) : (
              <div>
                <label htmlFor={`fileContent-${id}`} className="block text-xs font-medium mb-1">File Content (Text)</label>
                <textarea
                  id={`fileContent-${id}`}
                  value={fileContent}
                  onChange={(e) => setFileContent(e.target.value)}
                  rows={5}
                  placeholder="Enter text content to upload"
                  className="w-full p-1 text-xs border rounded resize-y"
                />
              </div>
            )}
          </>
        );
      default:
        return <p className="text-xs text-gray-500">Select an operation to configure.</p>;
    }
  };

  /**
   * Defines the content of the configuration panel for the FTP node.
   */
  const configPanel = (
    <div className="space-y-3">
      <div>
        <label htmlFor={`credential-${id}`} className="block text-xs font-medium mb-1">Credential</label>
        <select
          id={`credential-${id}`}
          value={credential}
          onChange={(e) => setCredential(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="">-- Select FTP/SFTP Credential --</option>
          {/* Populate dynamically */}
          <option value="myFtpServer">My FTP Server</option>
          <option value="mySftpServer">My SFTP Server</option>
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
          <option value="list">List folder content</option>
          <option value="download">Download a file</option>
          <option value="upload">Upload a file</option>
          <option value="rename">Rename or move a file/folder</option>
          <option value="delete">Delete a file or folder</option>
        </select>
      </div>

      {renderOperationFields()}

      <button
        className="w-full p-1 bg-green-700 text-white text-xs rounded hover:bg-green-800"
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
      color="green" // Distinct color for FTP operations
      nodeType="FTP"
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}