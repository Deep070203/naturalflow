import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * StopAndErrorNode component.
 * This node allows stopping a workflow execution and throwing a custom error,
 * either as a simple message or a structured JSON error object.
 */
export function StopAndErrorNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for the error type: 'errorMessage' or 'errorObject'
  const [errorType, setErrorType] = useState(data.config?.errorType || 'errorMessage');
  // State for the error message (if errorType is 'errorMessage')
  const [errorMessage, setErrorMessage] = useState(data.config?.errorMessage || 'Workflow stopped due to an error.');
  // State for the error object (if errorType is 'errorObject')
  const [errorObject, setErrorObject] = useState(data.config?.errorObject || '{\n  "code": "CUSTOM_ERROR",\n  "message": "Something went wrong!"\n}');

  /**
   * Saves the current configuration of the Stop And Error node.
   */
  const saveConfig = () => {
    let config: NodeData['config'] = { errorType };

    if (errorType === 'errorMessage') {
      config = { ...config, errorMessage };
    } else { // errorObject
      config = { ...config, errorObject };
    }

    data.config = config;
    setNodes(nodes =>
      nodes.map(node =>
        node.id === id ? { ...node, data: { ...node.data } } : node
      )
    );
  };

  /**
   * Defines the content of the configuration panel for the Stop And Error node.
   */
  const configPanel = (
    <div className="space-y-3">
      <div>
        <label htmlFor={`errorType-${id}`} className="block text-xs font-medium mb-1">Error Type</label>
        <select
          id={`errorType-${id}`}
          value={errorType}
          onChange={(e) => setErrorType(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="errorMessage">Error Message</option>
          <option value="errorObject">Error Object</option>
        </select>
      </div>

      {errorType === 'errorMessage' ? (
        <div>
          <label htmlFor={`errorMessage-${id}`} className="block text-xs font-medium mb-1">Error Message</label>
          <textarea
            id={`errorMessage-${id}`}
            value={errorMessage}
            onChange={(e) => setErrorMessage(e.target.value)}
            rows={4}
            placeholder="Enter the custom error message to throw."
            className="w-full p-1 text-xs border rounded resize-y"
          />
        </div>
      ) : (
        <div>
          <label htmlFor={`errorObject-${id}`} className="block text-xs font-medium mb-1">Error Object (JSON)</label>
          <textarea
            id={`errorObject-${id}`}
            value={errorObject}
            onChange={(e) => setErrorObject(e.target.value)}
            rows={8}
            placeholder="{\n  &quot;errorCode&quot;: 500,\n  &quot;details&quot;: &quot;Invalid input data&quot;\n}"
            className="w-full p-1 text-xs border rounded font-mono resize-y"
          />
          <p className="text-xs text-gray-500 mt-1">Enter a JSON object with custom error properties.</p>
        </div>
      )}

      <button
        className="w-full p-1 bg-red-700 text-white text-xs rounded hover:bg-red-800"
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
      color="red" // Distinct color for error handling
      nodeType="Stop And Error"
      hasTargetHandle={true}
      hasSourceHandle={false} // Typically a terminal node in an error path
      configPanel={configPanel}
    />
  );
}
