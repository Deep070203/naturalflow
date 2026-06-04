import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * DebugHelperNode component.
 * This node assists in testing workflows by simulating errors or generating random data.
 * Its configuration panel dynamically changes based on the selected "Category".
 */
export function DebugHelperNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for the main operation category
  const [category, setCategory] = useState(data.config?.category || 'doNothing');

  // States for 'Throw Error' category
  const [errorType, setErrorType] = useState(data.config?.errorType || 'Error');
  const [errorMessage, setErrorMessage] = useState(data.config?.errorMessage || 'Simulated error');

  // State for 'Out Of Memory' category
  const [memorySize, setMemorySize] = useState(data.config?.memorySize || '1MB');

  // States for 'Generate Random Data' category
  const [dataType, setDataType] = useState(data.config?.dataType || 'Address');
  const [nanoidAlphabet, setNanoidAlphabet] = useState(data.config?.nanoidAlphabet || 'abcdefghijklmnopqrstuvwxyz0123456789');
  const [nanoidLength, setNanoidLength] = useState(data.config?.nanoidLength || 10);
  const [seed, setSeed] = useState(data.config?.seed || '');
  const [numberOfItems, setNumberOfItems] = useState(data.config?.numberOfItems || 1);
  const [outputAsSingleArray, setOutputAsSingleArray] = useState(data.config?.outputAsSingleArray ?? true);

  /**
   * Saves the current configuration of the Debug Helper node.
   */
  const saveConfig = () => {
    let config: NodeData['config'] = { category };

    switch (category) {
      case 'throwError':
        config = { ...config, errorType, errorMessage };
        break;
      case 'outOfMemory':
        config = { ...config, memorySize };
        break;
      case 'generateRandomData':
        config = { ...config, dataType, seed, numberOfItems, outputAsSingleArray };
        if (dataType === 'Nanoids') {
          config = { ...config, nanoidAlphabet, nanoidLength };
        }
        break;
      case 'doNothing':
      default:
        // No additional parameters for 'doNothing'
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
   * Defines the content of the configuration panel for the Debug Helper node.
   */
  const configPanel = (
    <div className="space-y-3">
      <div>
        <label htmlFor={`category-${id}`} className="block text-xs font-medium mb-1">Category</label>
        <select
          id={`category-${id}`}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="doNothing">Do Nothing</option>
          <option value="throwError">Throw Error</option>
          <option value="outOfMemory">Out Of Memory</option>
          <option value="generateRandomData">Generate Random Data</option>
        </select>
      </div>

      {category === 'throwError' && (
        <>
          <div>
            <label htmlFor={`errorType-${id}`} className="block text-xs font-medium mb-1">Error Type</label>
            <select
              id={`errorType-${id}`}
              value={errorType}
              onChange={(e) => setErrorType(e.target.value)}
              className="w-full p-1 text-xs border rounded"
            >
              <option value="NodeApiError">NodeApiError</option>
              <option value="NodeOperationError">NodeOperationError</option>
              <option value="Error">Error</option>
            </select>
          </div>
          <div>
            <label htmlFor={`errorMessage-${id}`} className="block text-xs font-medium mb-1">Error Message</label>
            <input
              id={`errorMessage-${id}`}
              type="text"
              value={errorMessage}
              onChange={(e) => setErrorMessage(e.target.value)}
              placeholder="e.g., Something went wrong!"
              className="w-full p-1 text-xs border rounded"
            />
          </div>
        </>
      )}

      {category === 'outOfMemory' && (
        <div>
          <label htmlFor={`memorySize-${id}`} className="block text-xs font-medium mb-1">Memory Size to Generate</label>
          <input
            id={`memorySize-${id}`}
            type="text"
            value={memorySize}
            onChange={(e) => setMemorySize(e.target.value)}
            placeholder="e.g., 100MB, 1GB"
            className="w-full p-1 text-xs border rounded"
          />
        </div>
      )}

      {category === 'generateRandomData' && (
        <>
          <div>
            <label htmlFor={`dataType-${id}`} className="block text-xs font-medium mb-1">Data Type</label>
            <select
              id={`dataType-${id}`}
              value={dataType}
              onChange={(e) => setDataType(e.target.value)}
              className="w-full p-1 text-xs border rounded"
            >
              <option value="Address">Address</option>
              <option value="Coordinates">Coordinates</option>
              <option value="Credit Card">Credit Card</option>
              <option value="Email">Email</option>
              <option value="IPv4">IPv4</option>
              <option value="IPv6">IPv6</option>
              <option value="MAC">MAC</option>
              <option value="Nanoids">Nanoids</option>
              <option value="URL">URL</option>
              <option value="User Data">User Data</option>
              <option value="UUID">UUID</option>
              <option value="Version">Version</option>
            </select>
          </div>

          {dataType === 'Nanoids' && (
            <>
              <div>
                <label htmlFor={`nanoidAlphabet-${id}`} className="block text-xs font-medium mb-1">Nanoid Alphabet</label>
                <input
                  id={`nanoidAlphabet-${id}`}
                  type="text"
                  value={nanoidAlphabet}
                  onChange={(e) => setNanoidAlphabet(e.target.value)}
                  className="w-full p-1 text-xs border rounded"
                />
              </div>
              <div>
                <label htmlFor={`nanoidLength-${id}`} className="block text-xs font-medium mb-1">Nanoid Length</label>
                <input
                  id={`nanoidLength-${id}`}
                  type="number"
                  value={nanoidLength}
                  onChange={(e) => setNanoidLength(parseInt(e.target.value) || 10)}
                  className="w-full p-1 text-xs border rounded"
                />
              </div>
            </>
          )}

          <div>
            <label htmlFor={`numberOfItems-${id}`} className="block text-xs font-medium mb-1">Number of Items to Generate</label>
            <input
              id={`numberOfItems-${id}`}
              type="number"
              value={numberOfItems}
              onChange={(e) => setNumberOfItems(parseInt(e.target.value) || 1)}
              min="1"
              className="w-full p-1 text-xs border rounded"
            />
          </div>

          <div>
            <label htmlFor={`seed-${id}`} className="block text-xs font-medium mb-1">Seed (optional)</label>
            <input
              id={`seed-${id}`}
              type="text"
              value={seed}
              onChange={(e) => setSeed(e.target.value)}
              placeholder="Leave empty for random seed"
              className="w-full p-1 text-xs border rounded"
            />
          </div>

          <div className="flex items-center">
            <input
              id={`outputAsSingleArray-${id}`}
              type="checkbox"
              checked={outputAsSingleArray}
              onChange={(e) => setOutputAsSingleArray(e.target.checked)}
              className="mr-2"
            />
            <label htmlFor={`outputAsSingleArray-${id}`} className="text-xs font-medium">Output as Single Array</label>
          </div>
        </>
      )}

      <button
        className="w-full p-1 bg-gray-500 text-white text-xs rounded hover:bg-gray-600"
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
      color="gray" // Distinct color for debug node
      nodeType="Debug Helper"
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}