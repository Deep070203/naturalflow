import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * RenameKeysNode component.
 * This node renames keys of key-value pairs in the workflow data,
 * supporting both direct mapping and regular expressions.
 */
export function RenameKeysNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for direct key renames (array of { currentKey, newKey })
  const [keyRenames, setKeyRenames] = useState(data.config?.keyRenames || [{ currentKey: '', newKey: '' }]);
  // State for using regex
  const [useRegex, setUseRegex] = useState(data.config?.useRegex ?? false);
  // States for Regex options
  const [regex, setRegex] = useState(data.config?.regex || '');
  const [replaceWith, setReplaceWith] = useState(data.config?.replaceWith || '');
  const [caseInsensitive, setCaseInsensitive] = useState(data.config?.caseInsensitive ?? false);
  const [maxDepth, setMaxDepth] = useState(data.config?.maxDepth || -1); // -1 for unlimited, 0 for top-level only

  /**
   * Adds a new key rename row.
   */
  const addKeyRename = () => {
    setKeyRenames([...keyRenames, { currentKey: '', newKey: '' }]);
  };

  /**
   * Updates a specific key rename row.
   */
  const updateKeyRename = (index: number, type: 'currentKey' | 'newKey', e: React.ChangeEvent<HTMLInputElement>) => {
    const newRenames = [...keyRenames];
    newRenames[index][type] = e.target.value;
    setKeyRenames(newRenames);
  };

  /**
   * Removes a key rename row.
   */
  const removeKeyRename = (index: number) => {
    const newRenames = keyRenames.filter((_, i) => i !== index);
    setKeyRenames(newRenames);
  };

  /**
   * Saves the current configuration of the Rename Keys node.
   */
  const saveConfig = () => {
    let config: NodeData['config'] = { useRegex };

    if (useRegex) {
      config = { ...config, regex, replaceWith, caseInsensitive, maxDepth };
    } else {
      config = { ...config, keyRenames };
    }

    data.config = config;
    setNodes(nodes =>
      nodes.map(node =>
        node.id === id ? { ...node, data: { ...node.data } } : node
      )
    );
  };

  /**
   * Defines the content of the configuration panel for the Rename Keys node.
   */
  const configPanel = (
    <div className="space-y-3">
      <div className="flex items-center">
        <input
          id={`useRegex-${id}`}
          type="checkbox"
          checked={useRegex}
          onChange={(e) => setUseRegex(e.target.checked)}
          className="mr-2"
        />
        <label htmlFor={`useRegex-${id}`} className="text-sm font-medium">Use Regex</label>
      </div>

      {useRegex ? (
        <>
          <div>
            <label htmlFor={`regex-${id}`} className="block text-xs font-medium mb-1">Regular Expression</label>
            <input
              id={`regex-${id}`}
              type="text"
              value={regex}
              onChange={(e) => setRegex(e.target.value)}
              placeholder="e.g., ^old_prefix_(.*)$"
              className="w-full p-1 text-xs border rounded"
            />
          </div>
          <div>
            <label htmlFor={`replaceWith-${id}`} className="block text-xs font-medium mb-1">Replace With</label>
            <input
              id={`replaceWith-${id}`}
              type="text"
              value={replaceWith}
              onChange={(e) => setReplaceWith(e.target.value)}
              placeholder="e.g., new_prefix_$1"
              className="w-full p-1 text-xs border rounded"
            />
          </div>
          <div className="flex items-center">
            <input
              id={`caseInsensitive-${id}`}
              type="checkbox"
              checked={caseInsensitive}
              onChange={(e) => setCaseInsensitive(e.target.checked)}
              className="mr-2"
            />
            <label htmlFor={`caseInsensitive-${id}`} className="text-xs font-medium">Case Insensitive</label>
          </div>
          <div>
            <label htmlFor={`maxDepth-${id}`} className="block text-xs font-medium mb-1">Max Depth (-1 for unlimited, 0 for top-level only)</label>
            <input
              id={`maxDepth-${id}`}
              type="number"
              value={maxDepth}
              onChange={(e) => setMaxDepth(parseInt(e.target.value) || 0)}
              className="w-full p-1 text-xs border rounded"
            />
          </div>
        </>
      ) : (
        <div className="space-y-2">
          <h5 className="text-xs font-medium">Keys to Rename</h5>
          {keyRenames.map((rename, index) => (
            <div key={index} className="flex items-center space-x-2">
              <input
                type="text"
                value={rename.currentKey}
                onChange={(e) => updateKeyRename(index, 'currentKey', e)}
                placeholder="Current Key Name"
                className="flex-1 p-1 text-xs border rounded"
              />
              <span>→</span>
              <input
                type="text"
                value={rename.newKey}
                onChange={(e) => updateKeyRename(index, 'newKey', e)}
                placeholder="New Key Name"
                className="flex-1 p-1 text-xs border rounded"
              />
              <button
                onClick={() => removeKeyRename(index)}
                className="p-1 text-xs text-red-500 hover:text-red-700"
              >
                ×
              </button>
            </div>
          ))}
          <button
            onClick={addKeyRename}
            className="w-full p-1 border border-dashed text-xs rounded hover:bg-gray-100"
          >
            + Add New Key
          </button>
        </div>
      )}

      <button
        className="w-full p-1 bg-orange-500 text-white text-xs rounded hover:bg-orange-600"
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
      color="orange" // Distinct color for data manipulation
      nodeType="Rename Keys"
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}
