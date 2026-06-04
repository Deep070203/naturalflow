import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * ExecuteSubworkflowNode component.
 * This node runs another workflow (sub-workflow) from the current workflow.
 * It allows specifying the sub-workflow's source and passing input data.
 */
export function ExecuteSubworkflowNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for the source of the sub-workflow (database, local file, parameter, URL)
  const [source, setSource] = useState(data.config?.source || 'database');
  // States for 'Database' source
  const [workflowId, setWorkflowId] = useState(data.config?.workflowId || '');
  const [workflowLookupType, setWorkflowLookupType] = useState(data.config?.workflowLookupType || 'fromList'); // 'fromList' or 'byId'
  // State for 'Local File' source
  const [workflowPath, setWorkflowPath] = useState(data.config?.workflowPath || '');
  // State for 'Parameter' source
  const [workflowJson, setWorkflowJson] = useState(data.config?.workflowJson || '{\n  "nodes": [],\n  "edges": []\n}');
  // State for 'URL' source
  const [workflowUrl, setWorkflowUrl] = useState(data.config?.workflowUrl || '');

  // State for workflow inputs (dynamic, based on sub-workflow's trigger)
  // For demonstration, we'll use a simplified structure. In a real app,
  // this would be populated after selecting a sub-workflow.
  const [subworkflowInputs, setSubworkflowInputs] = useState(data.config?.subworkflowInputs || [{ name: 'input1', value: '', isExpression: false }]);
  const [attemptToConvertTypes, setAttemptToConvertTypes] = useState(data.config?.attemptToConvertTypes ?? false);

  // State for execution mode
  const [mode, setMode] = useState(data.config?.mode || 'runOnceAllItems'); // 'runOnceAllItems' or 'runOnceForEachItem'
  // State for waiting for sub-workflow completion
  const [waitForCompletion, setWaitForCompletion] = useState(data.config?.waitForCompletion ?? true);

  /**
   * Adds a new empty input row for sub-workflow inputs.
   * In a real app, these would be pre-populated from the selected sub-workflow's trigger.
   */
  const addSubworkflowInput = () => {
    setSubworkflowInputs([...subworkflowInputs, { name: '', value: '', isExpression: false }]);
  };

  /**
   * Updates a specific sub-workflow input field.
   */
  const updateSubworkflowInput = (index: number, type: 'name' | 'value' | 'isExpression', e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const newInputs = [...subworkflowInputs];
    if (type === 'isExpression') {
      newInputs[index][type] = (e.target as HTMLInputElement).checked;
    } else {
      newInputs[index][type] = e.target.value;
    }
    setSubworkflowInputs(newInputs);
  };

  /**
   * Removes a sub-workflow input row.
   */
  const removeSubworkflowInput = (index: number) => {
    const newInputs = subworkflowInputs.filter((_, i) => i !== index);
    setSubworkflowInputs(newInputs);
  };

  /**
   * Saves the current configuration of the Execute Sub-workflow node.
   */
  const saveConfig = () => {
    let config: NodeData['config'] = {
      source,
      mode,
      waitForCompletion,
      subworkflowInputs,
      attemptToConvertTypes,
    };

    switch (source) {
      case 'database':
        config = { ...config, workflowLookupType, workflowId };
        break;
      case 'localFile':
        config = { ...config, workflowPath };
        break;
      case 'parameter':
        config = { ...config, workflowJson };
        break;
      case 'url':
        config = { ...config, workflowUrl };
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
   * Defines the content of the configuration panel for the Execute Sub-workflow node.
   */
  const configPanel = (
    <div className="space-y-3">
      <div>
        <label htmlFor={`source-${id}`} className="block text-xs font-medium mb-1">Source</label>
        <select
          id={`source-${id}`}
          value={source}
          onChange={(e) => setSource(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="database">Database</option>
          <option value="localFile">Local File</option>
          <option value="parameter">Parameter</option>
          <option value="url">URL</option>
        </select>
      </div>

      {source === 'database' && (
        <div>
          <label htmlFor={`workflowLookupType-${id}`} className="block text-xs font-medium mb-1">Workflow Lookup</label>
          <select
            id={`workflowLookupType-${id}`}
            value={workflowLookupType}
            onChange={(e) => setWorkflowLookupType(e.target.value)}
            className="w-full p-1 text-xs border rounded"
          >
            <option value="fromList">From list</option>
            <option value="byId">Workflow ID</option>
          </select>
          <input
            type="text"
            value={workflowId}
            onChange={(e) => setWorkflowId(e.target.value)}
            placeholder={workflowLookupType === 'fromList' ? '-- Select Workflow --' : 'Enter Workflow ID'}
            className="w-full p-1 mt-1 text-xs border rounded"
            disabled={workflowLookupType === 'fromList'} // In a real app, this would be a dropdown when 'fromList'
          />
          <p className="text-xs text-gray-500 mt-1">The ID is found in the workflow URL after /workflow/.</p>
        </div>
      )}

      {source === 'localFile' && (
        <div>
          <label htmlFor={`workflowPath-${id}`} className="block text-xs font-medium mb-1">Workflow Path</label>
          <input
            id={`workflowPath-${id}`}
            type="text"
            value={workflowPath}
            onChange={(e) => setWorkflowPath(e.target.value)}
            placeholder="/path/to/workflow.json"
            className="w-full p-1 text-xs border rounded"
          />
        </div>
      )}

      {source === 'parameter' && (
        <div>
          <label htmlFor={`workflowJson-${id}`} className="block text-xs font-medium mb-1">Workflow JSON</label>
          <textarea
            id={`workflowJson-${id}`}
            value={workflowJson}
            onChange={(e) => setWorkflowJson(e.target.value)}
            rows={8}
            className="w-full p-1 text-xs border rounded font-mono resize-y"
            placeholder="Enter workflow JSON here"
          />
        </div>
      )}

      {source === 'url' && (
        <div>
          <label htmlFor={`workflowUrl-${id}`} className="block text-xs font-medium mb-1">Workflow URL</label>
          <input
            id={`workflowUrl-${id}`}
            type="url"
            value={workflowUrl}
            onChange={(e) => setWorkflowUrl(e.target.value)}
            placeholder="https://example.com/workflow.json"
            className="w-full p-1 text-xs border rounded"
          />
        </div>
      )}

      <hr className="my-2 border-gray-200" />
      <h4 className="text-sm font-medium">Workflow Inputs</h4>
      <p className="text-xs text-gray-500">
        These inputs are expected by the sub-workflow's trigger.
        (In a real app, these would be dynamically loaded after selecting a sub-workflow).
      </p>
      <div className="space-y-2">
        {subworkflowInputs.map((input, index) => (
          <div key={index} className="flex items-center space-x-2">
            <input
              type="text"
              value={input.name}
              onChange={(e) => updateSubworkflowInput(index, 'name', e)}
              placeholder="Input Name"
              className="flex-1 p-1 text-xs border rounded"
            />
            <textarea
              value={input.value}
              onChange={(e) => updateSubworkflowInput(index, 'value', e)}
              placeholder="Value or Expression"
              rows={1}
              className="flex-2 p-1 text-xs border rounded resize-y"
            />
            <div className="flex items-center">
              <input
                type="checkbox"
                checked={input.isExpression}
                onChange={(e) => updateSubworkflowInput(index, 'isExpression', e)}
                className="mr-1"
                title="Treat the value as an expression"
              />
              <span className="text-xs">Expr</span>
            </div>
            <button
              onClick={() => removeSubworkflowInput(index)}
              className="p-1 text-xs text-red-500 hover:text-red-700"
            >
              ×
            </button>
          </div>
        ))}
        <button
          onClick={addSubworkflowInput}
          className="w-full p-1 border border-dashed text-xs rounded hover:bg-gray-100"
        >
          + Add Input
        </button>
      </div>

      <div className="flex items-center">
        <input
          id={`attemptToConvertTypes-${id}`}
          type="checkbox"
          checked={attemptToConvertTypes}
          onChange={(e) => setAttemptToConvertTypes(e.target.checked)}
          className="mr-2"
        />
        <label htmlFor={`attemptToConvertTypes-${id}`} className="text-xs font-medium">Attempt to convert types</label>
      </div>

      <hr className="my-2 border-gray-200" />
      <h4 className="text-sm font-medium">Mode</h4>
      <div>
        <label htmlFor={`mode-${id}`} className="block text-xs font-medium mb-1">Execution Mode</label>
        <select
          id={`mode-${id}`}
          value={mode}
          onChange={(e) => setMode(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="runOnceAllItems">Run once with all items</option>
          <option value="runOnceForEachItem">Run once for each item</option>
        </select>
      </div>

      <div className="flex items-center">
        <input
          id={`waitForCompletion-${id}`}
          type="checkbox"
          checked={waitForCompletion}
          onChange={(e) => setWaitForCompletion(e.target.checked)}
          className="mr-2"
        />
        <label htmlFor={`waitForCompletion-${id}`} className="text-xs font-medium">Wait for Sub-Workflow Completion</label>
      </div>

      <button
        className="w-full p-1 bg-green-500 text-white text-xs rounded hover:bg-green-600"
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
      color="green" // Distinct color for workflow orchestration
      nodeType="Execute Sub-workflow"
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}
