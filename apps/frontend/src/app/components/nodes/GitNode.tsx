import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * GitNode component.
 * This node allows performing various Git operations on a local repository.
 * The configuration panel is highly dynamic based on the selected Git operation.
 */
export function GitNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for the selected Git operation
  const [operation, setOperation] = useState(data.config?.operation || 'status');
  // Common parameter: local path of the git repository
  const [repositoryPath, setRepositoryPath] = useState(data.config?.repositoryPath || '');

  // Operation-specific states
  // Add, Commit
  const [pathsToAdd, setPathsToAdd] = useState(data.config?.pathsToAdd || ''); // Comma-separated

  // Add Config
  const [configKey, setConfigKey] = useState(data.config?.configKey || '');
  const [configValue, setConfigValue] = useState(data.config?.configValue || '');
  const [configMode, setConfigMode] = useState(data.config?.configMode || 'set'); // 'set' or 'append'

  // Clone
  const [authentication, setAuthentication] = useState(data.config?.authentication || 'none'); // 'authenticate' or 'none'
  const [credential, setCredential] = useState(data.config?.credential || ''); // Git credential
  const [newRepositoryPath, setNewRepositoryPath] = useState(data.config?.newRepositoryPath || '');
  const [sourceRepository, setSourceRepository] = useState(data.config?.sourceRepository || '');

  // Commit
  const [commitMessage, setCommitMessage] = useState(data.config?.commitMessage || '');

  // Log
  const [returnAll, setReturnAll] = useState(data.config?.returnAll ?? true);
  const [limit, setLimit] = useState(data.config?.limit || 10);
  const [logFile, setLogFile] = useState(data.config?.logFile || '');

  // Push
  const [targetRepository, setTargetRepository] = useState(data.config?.targetRepository || '');

  // Tag
  const [tagName, setTagName] = useState(data.config?.tagName || '');

  /**
   * Saves the current configuration of the Git node.
   */
  const saveConfig = () => {
    let config: NodeData['config'] = { operation, repositoryPath };

    switch (operation) {
      case 'add':
        config = { ...config, pathsToAdd };
        break;
      case 'addConfig':
        config = { ...config, configKey, configValue, configMode };
        break;
      case 'clone':
        config = { ...config, authentication, newRepositoryPath, sourceRepository };
        if (authentication === 'authenticate') {
          config = { ...config, credential };
        }
        break;
      case 'commit':
        config = { ...config, commitMessage, pathsToAdd }; // pathsToAdd is optional for commit
        break;
      case 'fetch':
      case 'listConfig':
      case 'pull':
      case 'pushTags':
      case 'status':
      case 'userSetup':
        // Only repositoryPath is needed, already included
        break;
      case 'log':
        config = { ...config, returnAll, logFile };
        if (!returnAll) {
          config = { ...config, limit };
        }
        break;
      case 'push':
        config = { ...config, authentication, targetRepository };
        if (authentication === 'authenticate') {
          config = { ...config, credential };
        }
        break;
      case 'tag':
        config = { ...config, tagName };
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
   * Renders operation-specific fields for the Git node.
   */
  const renderOperationFields = () => {
    switch (operation) {
      case 'add':
        return (
          <div>
            <label htmlFor={`pathsToAdd-${id}`} className="block text-xs font-medium mb-1">Paths to Add (comma-separated)</label>
            <input
              id={`pathsToAdd-${id}`}
              type="text"
              value={pathsToAdd}
              onChange={(e) => setPathsToAdd(e.target.value)}
              placeholder="e.g., file.txt, folder/, *.js"
              className="w-full p-1 text-xs border rounded"
            />
            <p className="text-xs text-gray-500 mt-1">Leave blank to add all changes.</p>
          </div>
        );
      case 'addConfig':
        return (
          <>
            <div>
              <label htmlFor={`configKey-${id}`} className="block text-xs font-medium mb-1">Key</label>
              <input
                id={`configKey-${id}`}
                type="text"
                value={configKey}
                onChange={(e) => setConfigKey(e.target.value)}
                placeholder="e.g., user.name"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div>
              <label htmlFor={`configValue-${id}`} className="block text-xs font-medium mb-1">Value</label>
              <input
                id={`configValue-${id}`}
                type="text"
                value={configValue}
                onChange={(e) => setConfigValue(e.target.value)}
                placeholder="e.g., John Doe"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div>
              <label htmlFor={`configMode-${id}`} className="block text-xs font-medium mb-1">Mode</label>
              <select
                id={`configMode-${id}`}
                value={configMode}
                onChange={(e) => setConfigMode(e.target.value)}
                className="w-full p-1 text-xs border rounded"
              >
                <option value="set">Set</option>
                <option value="append">Append</option>
              </select>
            </div>
          </>
        );
      case 'clone':
        return (
          <>
            <div>
              <label htmlFor={`sourceRepository-${id}`} className="block text-xs font-medium mb-1">Source Repository URL</label>
              <input
                id={`sourceRepository-${id}`}
                type="text"
                value={sourceRepository}
                onChange={(e) => setSourceRepository(e.target.value)}
                placeholder="e.g., https://github.com/user/repo.git"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div>
              <label htmlFor={`newRepositoryPath-${id}`} className="block text-xs font-medium mb-1">New Repository Path</label>
              <input
                id={`newRepositoryPath-${id}`}
                type="text"
                value={newRepositoryPath}
                onChange={(e) => setNewRepositoryPath(e.target.value)}
                placeholder="/path/to/clone/repo"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div>
              <label htmlFor={`authentication-${id}`} className="block text-xs font-medium mb-1">Authentication</label>
              <select
                id={`authentication-${id}`}
                value={authentication}
                onChange={(e) => setAuthentication(e.target.value)}
                className="w-full p-1 text-xs border rounded"
              >
                <option value="none">None</option>
                <option value="authenticate">Authenticate</option>
              </select>
            </div>
            {authentication === 'authenticate' && (
              <div>
                <label htmlFor={`credential-${id}`} className="block text-xs font-medium mb-1">Credential for Git</label>
                <select
                  id={`credential-${id}`}
                  value={credential}
                  onChange={(e) => setCredential(e.target.value)}
                  className="w-full p-1 text-xs border rounded"
                >
                  <option value="">-- Select Git Credential --</option>
                  {/* Populate dynamically */}
                  <option value="myGitToken">My Git Token</option>
                </select>
              </div>
            )}
          </>
        );
      case 'commit':
        return (
          <>
            <div>
              <label htmlFor={`commitMessage-${id}`} className="block text-xs font-medium mb-1">Commit Message</label>
              <textarea
                id={`commitMessage-${id}`}
                value={commitMessage}
                onChange={(e) => setCommitMessage(e.target.value)}
                placeholder="e.g., Feat: Add new feature"
                rows={3}
                className="w-full p-1 text-xs border rounded resize-y"
              />
            </div>
            <div>
              <label htmlFor={`pathsToAdd-${id}`} className="block text-xs font-medium mb-1">Paths to Commit (optional)</label>
              <input
                id={`pathsToAdd-${id}`}
                type="text"
                value={pathsToAdd}
                onChange={(e) => setPathsToAdd(e.target.value)}
                placeholder="e.g., file.txt, folder/"
                className="w-full p-1 text-xs border rounded"
              />
              <p className="text-xs text-gray-500 mt-1">Leave blank to commit all &quot;added&quot; files.</p>
            </div>
          </>
        );
      case 'log':
        return (
          <>
            <div className="flex items-center">
              <input
                id={`returnAll-${id}`}
                type="checkbox"
                checked={returnAll}
                onChange={(e) => setReturnAll(e.target.checked)}
                className="mr-2"
              />
              <label htmlFor={`returnAll-${id}`} className="text-xs font-medium">Return All (Logs)</label>
            </div>
            {!returnAll && (
              <div>
                <label htmlFor={`limit-${id}`} className="block text-xs font-medium mb-1">Limit</label>
                <input
                  id={`limit-${id}`}
                  type="number"
                  value={limit}
                  onChange={(e) => setLimit(parseInt(e.target.value) || 1)}
                  min="1"
                  className="w-full p-1 text-xs border rounded"
                />
              </div>
            )}
            <div>
              <label htmlFor={`logFile-${id}`} className="block text-xs font-medium mb-1">File Path (optional)</label>
              <input
                id={`logFile-${id}`}
                type="text"
                value={logFile}
                onChange={(e) => setLogFile(e.target.value)}
                placeholder="e.g., src/index.js"
                className="w-full p-1 text-xs border rounded"
              />
              <p className="text-xs text-gray-500 mt-1">Get history of a specific file or folder.</p>
            </div>
          </>
        );
      case 'push':
        return (
          <>
            <div>
              <label htmlFor={`targetRepository-${id}`} className="block text-xs font-medium mb-1">Target Repository URL (optional)</label>
              <input
                id={`targetRepository-${id}`}
                type="text"
                value={targetRepository}
                onChange={(e) => setTargetRepository(e.target.value)}
                placeholder="e.g., https://github.com/user/repo.git"
                className="w-full p-1 text-xs border rounded"
              />
              <p className="text-xs text-gray-500 mt-1">Leave blank to push to default remote.</p>
            </div>
            <div>
              <label htmlFor={`authentication-${id}`} className="block text-xs font-medium mb-1">Authentication</label>
              <select
                id={`authentication-${id}`}
                value={authentication}
                onChange={(e) => setAuthentication(e.target.value)}
                className="w-full p-1 text-xs border rounded"
              >
                <option value="none">None</option>
                <option value="authenticate">Authenticate</option>
              </select>
            </div>
            {authentication === 'authenticate' && (
              <div>
                <label htmlFor={`credential-${id}`} className="block text-xs font-medium mb-1">Credential for Git</label>
                <select
                  id={`credential-${id}`}
                  value={credential}
                  onChange={(e) => setCredential(e.target.value)}
                  className="w-full p-1 text-xs border rounded"
                >
                  <option value="">-- Select Git Credential --</option>
                  {/* Populate dynamically */}
                  <option value="myGitToken">My Git Token</option>
                </select>
              </div>
            )}
          </>
        );
      case 'tag':
        return (
          <div>
            <label htmlFor={`tagName-${id}`} className="block text-xs font-medium mb-1">Tag Name</label>
            <input
              id={`tagName-${id}`}
              type="text"
              value={tagName}
              onChange={(e) => setTagName(e.target.value)}
              placeholder="e.g., v1.0.0"
              className="w-full p-1 text-xs border rounded"
            />
          </div>
        );
      case 'fetch':
      case 'listConfig':
      case 'pull':
      case 'pushTags':
      case 'status':
      case 'userSetup':
        return <p className="text-xs text-gray-500">No additional parameters for this operation beyond Repository Path.</p>;
      default:
        return <p className="text-xs text-gray-500">Select an operation to configure.</p>;
    }
  };

  /**
   * Defines the content of the configuration panel for the Git node.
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
          <option value="status">Return Status</option>
          <option value="add">Add file/folder</option>
          <option value="addConfig">Add Config</option>
          <option value="clone">Clone repository</option>
          <option value="commit">Commit files/folders</option>
          <option value="fetch">Fetch from remote</option>
          <option value="listConfig">List Config</option>
          <option value="log">Log history</option>
          <option value="pull">Pull from remote</option>
          <option value="push">Push to remote</option>
          <option value="pushTags">Push Tags to remote</option>
          <option value="tag">Create a new Tag</option>
          <option value="userSetup">User Setup</option>
        </select>
      </div>

      {/* Repository Path is common to almost all Git operations */}
      {operation !== 'clone' && ( // Clone has New Repository Path instead
        <div>
          <label htmlFor={`repositoryPath-${id}`} className="block text-xs font-medium mb-1">Repository Path</label>
          <input
            id={`repositoryPath-${id}`}
            type="text"
            value={repositoryPath}
            onChange={(e) => setRepositoryPath(e.target.value)}
            placeholder="/path/to/your/git/repo"
            className="w-full p-1 text-xs border rounded"
          />
          <p className="text-xs text-gray-500 mt-1">The local path of the git repository.</p>
        </div>
      )}

      {renderOperationFields()}

      <button
        className="w-full p-1 bg-gray-700 text-white text-xs rounded hover:bg-gray-800"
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
      color="gray" // Distinct color for Git operations
      nodeType="Git"
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}
