import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * RemoveDuplicatesNode component.
 * This node identifies and removes duplicate items within the current input
 * or by comparing against items from previous executions. It also allows clearing
 * the deduplication history.
 */
export function RemoveDuplicatesNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for the main operation mode
  const [operation, setOperation] = useState(data.config?.operation || 'removeCurrentInput'); // 'removeCurrentInput', 'removePreviousExecutions', 'clearHistory'

  // States for 'Remove Items Repeated Within Current Input'
  const [compareType, setCompareType] = useState(data.config?.compareType || 'allFields'); // 'allFields', 'allFieldsExcept', 'selectedFields'
  const [fieldsToExclude, setFieldsToExclude] = useState(data.config?.fieldsToExclude || ''); // Comma-separated
  const [fieldsToInclude, setFieldsToInclude] = useState(data.config?.fieldsToInclude || ''); // Comma-separated
  const [disableDotNotation, setDisableDotNotation] = useState(data.config?.disableDotNotation ?? false);
  const [removeOtherFields, setRemoveOtherFields] = useState(data.config?.removeOtherFields ?? false);

  // States for 'Remove Items Processed in Previous Executions'
  const [keepItemsWhere, setKeepItemsWhere] = useState(data.config?.keepItemsWhere || 'newValue'); // 'newValue', 'valueIsHigher', 'valueIsLaterDate'
  const [valueToDedupeOn, setValueToDedupeOn] = useState(data.config?.valueToDedupeOn || ''); // Field(s) to compare
  const [scope, setScope] = useState(data.config?.scope || 'node'); // 'node', 'workflow'
  const [historySize, setHistorySize] = useState(data.config?.historySize || 10000);

  // States for 'Clear Deduplication History'
  const [clearMode, setClearMode] = useState(data.config?.clearMode || 'cleanDatabase'); // 'cleanDatabase'
  const [clearScope, setClearScope] = useState(data.config?.clearScope || 'node'); // 'node', 'workflow'

  /**
   * Saves the current configuration of the Remove Duplicates node.
   */
  const saveConfig = () => {
    let config: NodeData['config'] = { operation };

    switch (operation) {
      case 'removeCurrentInput':
        config = { ...config, compareType, disableDotNotation, removeOtherFields };
        if (compareType === 'allFieldsExcept') {
          config = { ...config, fieldsToExclude };
        } else if (compareType === 'selectedFields') {
          config = { ...config, fieldsToInclude };
        }
        break;
      case 'removePreviousExecutions':
        config = { ...config, keepItemsWhere, valueToDedupeOn, scope };
        if (keepItemsWhere === 'newValue') {
          config = { ...config, historySize };
        }
        break;
      case 'clearHistory':
        config = { ...config, clearMode, clearScope };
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
   * Renders operation-specific fields for the Remove Duplicates node.
   */
  const renderOperationFields = () => {
    switch (operation) {
      case 'removeCurrentInput':
        return (
          <>
            <div>
              <label htmlFor={`compareType-${id}`} className="block text-xs font-medium mb-1">Compare</label>
              <select
                id={`compareType-${id}`}
                value={compareType}
                onChange={(e) => setCompareType(e.target.value)}
                className="w-full p-1 text-xs border rounded"
              >
                <option value="allFields">All Fields</option>
                <option value="allFieldsExcept">All Fields Except</option>
                <option value="selectedFields">Selected Fields</option>
              </select>
            </div>
            {compareType === 'allFieldsExcept' && (
              <div>
                <label htmlFor={`fieldsToExclude-${id}`} className="block text-xs font-medium mb-1">Fields to Exclude (comma-separated)</label>
                <input
                  id={`fieldsToExclude-${id}`}
                  type="text"
                  value={fieldsToExclude}
                  onChange={(e) => setFieldsToExclude(e.target.value)}
                  placeholder="e.g., id, timestamp"
                  className="w-full p-1 text-xs border rounded"
                />
              </div>
            )}
            {compareType === 'selectedFields' && (
              <div>
                <label htmlFor={`fieldsToInclude-${id}`} className="block text-xs font-medium mb-1">Selected Fields (comma-separated)</label>
                <input
                  id={`fieldsToInclude-${id}`}
                  type="text"
                  value={fieldsToInclude}
                  onChange={(e) => setFieldsToInclude(e.target.value)}
                  placeholder="e.g., email, orderId"
                  className="w-full p-1 text-xs border rounded"
                />
              </div>
            )}
            {(compareType === 'allFieldsExcept' || compareType === 'selectedFields') && (
              <>
                <div className="flex items-center">
                  <input
                    id={`disableDotNotation-${id}`}
                    type="checkbox"
                    checked={disableDotNotation}
                    onChange={(e) => setDisableDotNotation(e.target.checked)}
                    className="mr-2"
                  />
                  <label htmlFor={`disableDotNotation-${id}`} className="text-xs font-medium">Disable Dot Notation</label>
                </div>
                <div className="flex items-center">
                  <input
                    id={`removeOtherFields-${id}`}
                    type="checkbox"
                    checked={removeOtherFields}
                    onChange={(e) => setRemoveOtherFields(e.target.checked)}
                    className="mr-2"
                  />
                  <label htmlFor={`removeOtherFields-${id}`} className="text-xs font-medium">Remove Other Fields (Not used in comparison)</label>
                </div>
              </>
            )}
          </>
        );
      case 'removePreviousExecutions':
        return (
          <>
            <div>
              <label htmlFor={`keepItemsWhere-${id}`} className="block text-xs font-medium mb-1">Keep Items Where</label>
              <select
                id={`keepItemsWhere-${id}`}
                value={keepItemsWhere}
                onChange={(e) => setKeepItemsWhere(e.target.value)}
                className="w-full p-1 text-xs border rounded"
              >
                <option value="newValue">Value Is New</option>
                <option value="valueIsHigher">Value Is Higher than Any Previous Value</option>
                <option value="valueIsLaterDate">Value Is a Date Later than Any Previous Date</option>
              </select>
            </div>
            <div>
              <label htmlFor={`valueToDedupeOn-${id}`} className="block text-xs font-medium mb-1">Value to Dedupe On</label>
              <input
                id={`valueToDedupeOn-${id}`}
                type="text"
                value={valueToDedupeOn}
                onChange={(e) => setValueToDedupeOn(e.target.value)}
                placeholder="e.g., 'id', 'orderTimestamp'"
                className="w-full p-1 text-xs border rounded"
              />
              <p className="text-xs text-gray-500 mt-1">
                Field(s) to compare. Format depends on &quot;Keep Items Where&quot; selection.
              </p>
            </div>
            <div>
              <label htmlFor={`scope-${id}`} className="block text-xs font-medium mb-1">Scope</label>
              <select
                id={`scope-${id}`}
                value={scope}
                onChange={(e) => setScope(e.target.value)}
                className="w-full p-1 text-xs border rounded"
              >
                <option value="node">Node (Default)</option>
                <option value="workflow">Workflow</option>
              </select>
              <p className="text-xs text-gray-500 mt-1">
                How deduplication history is stored (per node or shared across workflow).
              </p>
            </div>
            {keepItemsWhere === 'newValue' && (
              <div>
                <label htmlFor={`historySize-${id}`} className="block text-xs font-medium mb-1">History Size</label>
                <input
                  id={`historySize-${id}`}
                  type="number"
                  value={historySize}
                  onChange={(e) => setHistorySize(parseInt(e.target.value) || 0)}
                  min="0"
                  className="w-full p-1 text-xs border rounded"
                />
                <p className="text-xs text-gray-500 mt-1">Number of items to store for tracking duplicates.</p>
              </div>
            )}
          </>
        );
      case 'clearHistory':
        return (
          <>
            <div>
              <label htmlFor={`clearMode-${id}`} className="block text-xs font-medium mb-1">Mode</label>
              <select
                id={`clearMode-${id}`}
                value={clearMode}
                onChange={(e) => setClearMode(e.target.value)}
                className="w-full p-1 text-xs border rounded"
              >
                <option value="cleanDatabase">Clean Database (Deletes all history)</option>
              </select>
            </div>
            <div>
              <label htmlFor={`clearScope-${id}`} className="block text-xs font-medium mb-1">Scope</label>
              <select
                id={`clearScope-${id}`}
                value={clearScope}
                onChange={(e) => setClearScope(e.target.value)}
                className="w-full p-1 text-xs border rounded"
              >
                <option value="node">Node (Default)</option>
                <option value="workflow">Workflow</option>
              </select>
              <p className="text-xs text-gray-500 mt-1">
                Which deduplication history to clear (specific node or shared workflow history).
              </p>
            </div>
          </>
        );
      default:
        return <p className="text-xs text-gray-500">Select an operation to configure.</p>;
    }
  };

  /**
   * Defines the content of the configuration panel for the Remove Duplicates node.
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
          <option value="removeCurrentInput">Remove Items Repeated Within Current Input</option>
          <option value="removePreviousExecutions">Remove Items Processed in Previous Executions</option>
          <option value="clearHistory">Clear Deduplication History</option>
        </select>
      </div>

      {renderOperationFields()}

      <button
        className="w-full p-1 bg-red-500 text-white text-xs rounded hover:bg-red-600"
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
      color="red" // Distinct color for data cleaning
      nodeType="Remove Duplicates"
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}
