import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * EvaluationNode component.
 * This node performs operations related to AI workflow evaluations,
 * such as setting outputs, recording metrics, or branching based on evaluation status.
 * Its configuration panel is dynamic based on the selected operation.
 */
export function EvaluationNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for the main evaluation operation
  const [operation, setOperation] = useState(data.config?.operation || 'checkIfEvaluating');

  // States for 'Set Outputs' operation
  const [googleSheetsCredential, setGoogleSheetsCredential] = useState(data.config?.googleSheetsCredential || '');
  const [documentContainingDataset, setDocumentContainingDataset] = useState(data.config?.documentContainingDataset || '');
  const [documentLookupType, setDocumentLookupType] = useState(data.config?.documentLookupType || 'fromList');
  const [sheetContainingDataset, setSheetContainingDataset] = useState(data.config?.sheetContainingDataset || '');
  const [sheetLookupType, setSheetLookupType] = useState(data.config?.sheetLookupType || 'fromList');
  // Array of { name, value, isExpression } for outputs
  const [outputs, setOutputs] = useState(data.config?.outputs || [{ name: '', value: '', isExpression: false }]);

  // States for 'Set Metrics' operation
  // Array of { name, value, isExpression } for metrics
  const [metrics, setMetrics] = useState(data.config?.metrics || [{ name: '', value: '', isExpression: false }]);

  /**
   * Adds a new empty output row for 'Set Outputs'.
   */
  const addOutputField = () => {
    setOutputs([...outputs, { name: '', value: '', isExpression: false }]);
  };

  /**
   * Updates a specific output field's name, value, or expression status.
   */
  const updateOutputField = (index: number, type: 'name' | 'value' | 'isExpression', e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const newOutputs = [...outputs];
    if (type === 'isExpression') {
      newOutputs[index][type] = (e.target as HTMLInputElement).checked;
    } else {
      newOutputs[index][type] = e.target.value;
    }
    setOutputs(newOutputs);
  };

  /**
   * Removes an output field row.
   */
  const removeOutputField = (index: number) => {
    const newOutputs = outputs.filter((_, i) => i !== index);
    setOutputs(newOutputs);
  };

  /**
   * Adds a new empty metric row for 'Set Metrics'.
   */
  const addMetricField = () => {
    setMetrics([...metrics, { name: '', value: '', isExpression: false }]);
  };

  /**
   * Updates a specific metric field's name, value, or expression status.
   */
  const updateMetricField = (index: number, type: 'name' | 'value' | 'isExpression', e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const newMetrics = [...metrics];
    if (type === 'isExpression') {
      newMetrics[index][type] = (e.target as HTMLInputElement).checked;
    } else {
      newMetrics[index][type] = e.target.value;
    }
    setMetrics(newMetrics);
  };

  /**
   * Removes a metric field row.
   */
  const removeMetricField = (index: number) => {
    const newMetrics = metrics.filter((_, i) => i !== index);
    setMetrics(newMetrics);
  };

  /**
   * Saves the current configuration of the Evaluation node.
   */
  const saveConfig = () => {
    let config: NodeData['config'] = { operation };

    switch (operation) {
      case 'setOutputs':
        config = {
          ...config,
          googleSheetsCredential,
          documentContainingDataset,
          documentLookupType,
          sheetContainingDataset,
          sheetLookupType,
          outputs,
        };
        break;
      case 'setMetrics':
        config = { ...config, metrics };
        break;
      case 'checkIfEvaluating':
      default:
        // No additional parameters for 'checkIfEvaluating'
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
   * Defines the content of the configuration panel for the Evaluation node.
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
          <option value="checkIfEvaluating">Check If Evaluating</option>
          <option value="setOutputs">Set Outputs</option>
          <option value="setMetrics">Set Metrics</option>
        </select>
      </div>

      {operation === 'setOutputs' && (
        <>
          <div>
            <label htmlFor={`googleSheetsCredential-${id}`} className="block text-xs font-medium mb-1">Credential to connect with</label>
            <select
              id={`googleSheetsCredential-${id}`}
              value={googleSheetsCredential}
              onChange={(e) => setGoogleSheetsCredential(e.target.value)}
              className="w-full p-1 text-xs border rounded"
            >
              <option value="">-- Select Google Sheets Credential --</option>
              {/* Populate dynamically */}
              <option value="myGoogleSheets">My Google Sheets</option>
            </select>
          </div>
          <div>
            <label htmlFor={`documentLookupType-${id}`} className="block text-xs font-medium mb-1">Document Containing Dataset</label>
            <select
              id={`documentLookupType-${id}`}
              value={documentLookupType}
              onChange={(e) => setDocumentLookupType(e.target.value)}
              className="w-full p-1 text-xs border rounded"
            >
              <option value="fromList">From list</option>
              <option value="byUrl">By URL</option>
              <option value="byId">By ID</option>
            </select>
            {/* Input field for document based on lookup type */}
            <input
              type="text"
              value={documentContainingDataset}
              onChange={(e) => setDocumentContainingDataset(e.target.value)}
              placeholder={
                documentLookupType === 'fromList' ? '-- Select Document --' :
                documentLookupType === 'byUrl' ? 'https://docs.google.com/spreadsheets/d/...' :
                'spreadsheetId'
              }
              className="w-full p-1 mt-1 text-xs border rounded"
              disabled={documentLookupType === 'fromList'} // Disable if selecting from list
            />
          </div>
          <div>
            <label htmlFor={`sheetLookupType-${id}`} className="block text-xs font-medium mb-1">Sheet Containing Dataset</label>
            <select
              id={`sheetLookupType-${id}`}
              value={sheetLookupType}
              onChange={(e) => setSheetLookupType(e.target.value)}
              className="w-full p-1 text-xs border rounded"
            >
              <option value="fromList">From list</option>
              <option value="byUrl">By URL</option>
              <option value="byId">By ID</option>
              <option value="byName">By Name</option>
            </select>
            {/* Input field for sheet based on lookup type */}
            <input
              type="text"
              value={sheetContainingDataset}
              onChange={(e) => setSheetContainingDataset(e.target.value)}
              placeholder={
                sheetLookupType === 'fromList' ? '-- Select Sheet --' :
                sheetLookupType === 'byUrl' ? 'https://docs.google.com/spreadsheets/d/aBC/edit#gid=sheetId' :
                sheetLookupType === 'byId' ? 'sheetId' :
                'Sheet Name'
              }
              className="w-full p-1 mt-1 text-xs border rounded"
              disabled={sheetLookupType === 'fromList'} // Disable if selecting from list
            />
          </div>

          <h5 className="text-xs font-medium mt-3">Outputs to Set</h5>
          <div className="space-y-2">
            {outputs.map((output, index) => (
              <div key={index} className="flex items-center space-x-2">
                <input
                  type="text"
                  value={output.name}
                  onChange={(e) => updateOutputField(index, 'name', e)}
                  placeholder="Column Name"
                  className="flex-1 p-1 text-xs border rounded"
                />
                <textarea
                  value={output.value}
                  onChange={(e) => updateOutputField(index, 'value', e)}
                  placeholder="Value or Expression"
                  rows={1}
                  className="flex-2 p-1 text-xs border rounded resize-y"
                />
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={output.isExpression}
                    onChange={(e) => updateOutputField(index, 'isExpression', e)}
                    className="mr-1"
                    title="Treat the value as an expression"
                  />
                  <span className="text-xs">Expr</span>
                </div>
                <button
                  onClick={() => removeOutputField(index)}
                  className="p-1 text-xs text-red-500 hover:text-red-700"
                >
                  ×
                </button>
              </div>
            ))}
            <button
              onClick={addOutputField}
              className="w-full p-1 border border-dashed text-xs rounded hover:bg-gray-100"
            >
              + Add Output
            </button>
          </div>
        </>
      )}

      {operation === 'setMetrics' && (
        <>
          <h5 className="text-xs font-medium mt-3">Metrics to Record</h5>
          <div className="space-y-2">
            {metrics.map((metric, index) => (
              <div key={index} className="flex items-center space-x-2">
                <input
                  type="text"
                  value={metric.name}
                  onChange={(e) => updateMetricField(index, 'name', e)}
                  placeholder="Metric Name"
                  className="flex-1 p-1 text-xs border rounded"
                  title="Name of the metric to record"
                />
                <input
                  type="text" // Can be number or expression, so keeping as text
                  value={metric.value}
                  onChange={(e) => updateMetricField(index, 'value', e)}
                  placeholder="Numeric Value or Expression"
                  className="flex-2 p-1 text-xs border rounded"
                  title="Value or expression to record"
                />
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={metric.isExpression}
                    onChange={(e) => updateMetricField(index, 'isExpression', e)}
                    className="mr-1"
                    title="Treat the value as an expression"
                  />
                  <span className="text-xs">Expr</span>
                </div>
                <button
                  onClick={() => removeMetricField(index)}
                  className="p-1 text-xs text-red-500 hover:text-red-700"
                >
                  ×
                </button>
              </div>
            ))}
            <button
              onClick={addMetricField}
              className="w-full p-1 border border-dashed text-xs rounded hover:bg-gray-100"
            >
              + Add Metric
            </button>
          </div>
        </>
      )}

      {operation === 'checkIfEvaluating' && (
        <div className="p-3 text-xs text-gray-700 border border-gray-200 rounded">
          <p className="font-semibold mb-1">This operation checks if the current workflow execution is part of an evaluation.</p>
          <p>It provides branching output paths (not explicitly shown with separate handles on this `BaseNode` due to current component structure) for when it *is* evaluating and when it *is not*.</p>
          <p>No direct configuration is needed here.</p>
        </div>
      )}

      <button
        className="w-full p-1 bg-yellow-500 text-white text-xs rounded hover:bg-yellow-600"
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
      color="yellow" // Distinct color for evaluation/AI
      nodeType="Evaluation"
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}