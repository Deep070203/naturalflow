import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * MergeNode component.
 * This node combines data from multiple input streams based on a selected mode
 * such as Append, Combine (by matching fields or position), All Possible Combinations,
 * SQL Query, or Choose Branch.
 */
export function MergeNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for the main merge mode
  const [mode, setMode] = useState(data.config?.mode || 'append');

  // States for 'Append' mode
  const [numberOfInputs, setNumberOfInputs] = useState(data.config?.numberOfInputs || 2); // How many inputs to expect

  // States for 'Combine' mode
  const [combineBy, setCombineBy] = useState(data.config?.combineBy || 'matchingFields'); // 'matchingFields', 'position', 'allPossibleCombinations'
  // 'Matching Fields' specific
  const [fieldsToMatch, setFieldsToMatch] = useState(data.config?.fieldsToMatch || [{ name: '' }]); // Array of { name: string }
  const [outputType, setOutputType] = useState(data.config?.outputType || 'keepMatches'); // 'keepMatches', 'keepNonMatches', 'keepEverything', 'enrichInput1', 'enrichInput2'
  // 'Combine' options (common to all combineBy types)
  const [clashHandling, setClashHandling] = useState(data.config?.clashHandling || 'prioritizeInput2'); // 'prioritizeInput1', 'prioritizeInput2', 'alwaysAddInputNumber'
  const [mergingNestedFields, setMergingNestedFields] = useState(data.config?.mergingNestedFields || 'deepMerge'); // 'deepMerge', 'shallowMerge'
  const [fuzzyCompare, setFuzzyCompare] = useState(data.config?.fuzzyCompare ?? false);
  const [disableDotNotation, setDisableDotNotation] = useState(data.config?.disableDotNotation ?? false);
  const [multipleMatches, setMultipleMatches] = useState(data.config?.multipleMatches || 'includeAllMatches'); // 'includeAllMatches', 'includeFirstMatchOnly'
  const [includeAnyUnpairedItems, setIncludeAnyUnpairedItems] = useState(data.config?.includeAnyUnpairedItems ?? false); // Only for 'position' combineBy

  // States for 'SQL Query' mode
  const [sqlQuery, setSqlQuery] = useState(data.config?.sqlQuery || 'SELECT * FROM input1 LEFT JOIN input2 ON input1.id = input2.id');

  // States for 'Choose Branch' mode
  const [outputBranch, setOutputBranch] = useState(data.config?.outputBranch || 'input1Data'); // 'input1Data', 'input2Data', 'singleEmptyItem'

  /**
   * Helper to add a new field to match.
   */
  const addFieldToMatch = () => {
    setFieldsToMatch([...fieldsToMatch, { name: '' }]);
  };

  /**
   * Helper to update a field to match.
   */
  const updateFieldToMatch = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const newFields = [...fieldsToMatch];
    newFields[index].name = e.target.value;
    setFieldsToMatch(newFields);
  };

  /**
   * Helper to remove a field to match.
   */
  const removeFieldToMatch = (index: number) => {
    const newFields = fieldsToMatch.filter((_, i) => i !== index);
    setFieldsToMatch(newFields);
  };

  /**
   * Saves the current configuration of the Merge node.
   */
  const saveConfig = () => {
    let config: NodeData['config'] = { mode };

    switch (mode) {
      case 'append':
        config = { ...config, numberOfInputs };
        break;
      case 'combine':
        config = {
          ...config,
          combineBy,
          clashHandling,
          mergingNestedFields,
          fuzzyCompare,
          disableDotNotation,
          multipleMatches,
        };
        if (combineBy === 'matchingFields') {
          config = { ...config, fieldsToMatch, outputType };
        } else if (combineBy === 'position') {
          config = { ...config, includeAnyUnpairedItems };
        }
        break;
      case 'sqlQuery':
        config = { ...config, sqlQuery };
        break;
      case 'chooseBranch':
        config = { ...config, outputBranch };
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
   * Renders operation-specific fields for the Merge node.
   */
  const renderModeFields = () => {
    switch (mode) {
      case 'append':
        return (
          <div>
            <label htmlFor={`numberOfInputs-${id}`} className="block text-xs font-medium mb-1">Number of Inputs</label>
            <input
              id={`numberOfInputs-${id}`}
              type="number"
              value={numberOfInputs}
              onChange={(e) => setNumberOfInputs(parseInt(e.target.value) || 2)}
              min="2"
              className="w-full p-1 text-xs border rounded"
            />
            <p className="text-xs text-gray-500 mt-1">Outputs items of each input, one after another.</p>
          </div>
        );
      case 'combine':
        return (
          <>
            <div>
              <label htmlFor={`combineBy-${id}`} className="block text-xs font-medium mb-1">Combine By</label>
              <select
                id={`combineBy-${id}`}
                value={combineBy}
                onChange={(e) => setCombineBy(e.target.value)}
                className="w-full p-1 text-xs border rounded"
              >
                <option value="matchingFields">Matching Fields</option>
                <option value="position">Position</option>
                <option value="allPossibleCombinations">All Possible Combinations</option>
              </select>
            </div>

            {combineBy === 'matchingFields' && (
              <>
                <h5 className="text-xs font-medium mt-3">Fields to Match</h5>
                <div className="space-y-2">
                  {fieldsToMatch.map((field, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <input
                        type="text"
                        value={field.name}
                        onChange={(e) => updateFieldToMatch(index, e)}
                        placeholder="Field Name"
                        className="flex-1 p-1 text-xs border rounded"
                      />
                      <button
                        onClick={() => removeFieldToMatch(index)}
                        className="p-1 text-xs text-red-500 hover:text-red-700"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={addFieldToMatch}
                    className="w-full p-1 border border-dashed text-xs rounded hover:bg-gray-100"
                  >
                    + Add Field
                  </button>
                </div>
                <div className="mt-3">
                  <label htmlFor={`outputType-${id}`} className="block text-xs font-medium mb-1">Output Type</label>
                  <select
                    id={`outputType-${id}`}
                    value={outputType}
                    onChange={(e) => setOutputType(e.target.value)}
                    className="w-full p-1 text-xs border rounded"
                  >
                    <option value="keepMatches">Keep Matches (Inner Join)</option>
                    <option value="keepNonMatches">Keep Non-Matches</option>
                    <option value="keepEverything">Keep Everything (Outer Join)</option>
                    <option value="enrichInput1">Enrich Input 1 (Left Join)</option>
                    <option value="enrichInput2">Enrich Input 2 (Right Join)</option>
                  </select>
                </div>
              </>
            )}

            {combineBy === 'position' && (
              <div className="flex items-center">
                <input
                  id={`includeAnyUnpairedItems-${id}`}
                  type="checkbox"
                  checked={includeAnyUnpairedItems}
                  onChange={(e) => setIncludeAnyUnpairedItems(e.target.checked)}
                  className="mr-2"
                />
                <label htmlFor={`includeAnyUnpairedItems-${id}`} className="text-xs font-medium">Include Any Unpaired Items</label>
              </div>
            )}

            <h5 className="text-xs font-medium mt-3">Combine Options</h5>
            <div>
              <label htmlFor={`clashHandling-${id}`} className="block text-xs font-medium mb-1">Clash Handling</label>
              <select
                id={`clashHandling-${id}`}
                value={clashHandling}
                onChange={(e) => setClashHandling(e.target.value)}
                className="w-full p-1 text-xs border rounded"
              >
                <option value="prioritizeInput2">Prioritize Input 2 (Default)</option>
                <option value="prioritizeInput1">Prioritize Input 1</option>
                <option value="alwaysAddInputNumber">Always Add Input Number to Field Names</option>
              </select>
            </div>
            <div>
              <label htmlFor={`mergingNestedFields-${id}`} className="block text-xs font-medium mb-1">Merging Nested Fields</label>
              <select
                id={`mergingNestedFields-${id}`}
                value={mergingNestedFields}
                onChange={(e) => setMergingNestedFields(e.target.value)}
                className="w-full p-1 text-xs border rounded"
              >
                <option value="deepMerge">Deep Merge (All levels)</option>
                <option value="shallowMerge">Shallow Merge (Top level only)</option>
              </select>
            </div>
            <div className="flex items-center">
              <input
                id={`fuzzyCompare-${id}`}
                type="checkbox"
                checked={fuzzyCompare}
                onChange={(e) => setFuzzyCompare(e.target.checked)}
                className="mr-2"
              />
              <label htmlFor={`fuzzyCompare-${id}`} className="text-xs font-medium">Fuzzy Compare (Tolerate type differences)</label>
            </div>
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
            <div>
              <label htmlFor={`multipleMatches-${id}`} className="block text-xs font-medium mb-1">Multiple Matches</label>
              <select
                id={`multipleMatches-${id}`}
                value={multipleMatches}
                onChange={(e) => setMultipleMatches(e.target.value)}
                className="w-full p-1 text-xs border rounded"
              >
                <option value="includeAllMatches">Include All Matches</option>
                <option value="includeFirstMatchOnly">Include First Match Only</option>
              </select>
            </div>
          </>
        );
      case 'sqlQuery':
        return (
          <div>
            <label htmlFor={`sqlQuery-${id}`} className="block text-xs font-medium mb-1">SQL Query</label>
            <textarea
              id={`sqlQuery-${id}`}
              value={sqlQuery}
              onChange={(e) => setSqlQuery(e.target.value)}
              placeholder="SELECT * FROM input1 JOIN input2 ON input1.id = input2.id"
              rows={8}
              className="w-full p-1 text-xs border rounded font-mono resize-y"
            />
            <p className="text-xs text-gray-500 mt-1">
              Use `input1`, `input2`, etc., to refer to incoming data streams.
            </p>
          </div>
        );
      case 'chooseBranch':
        return (
          <div>
            <label htmlFor={`outputBranch-${id}`} className="block text-xs font-medium mb-1">Output</label>
            <select
              id={`outputBranch-${id}`}
              value={outputBranch}
              onChange={(e) => setOutputBranch(e.target.value)}
              className="w-full p-1 text-xs border rounded"
            >
              <option value="input1Data">Input 1 Data</option>
              <option value="input2Data">Input 2 Data</option>
              <option value="singleEmptyItem">A Single, Empty Item</option>
            </select>
            <p className="text-xs text-gray-500 mt-1">
              This option always waits for data from all connected inputs before proceeding.
            </p>
          </div>
        );
      default:
        return <p className="text-xs text-gray-500">Select a merge mode to configure.</p>;
    }
  };

  /**
   * Defines the content of the configuration panel for the Merge node.
   */
  const configPanel = (
    <div className="space-y-3">
      <div>
        <label htmlFor={`mode-${id}`} className="block text-xs font-medium mb-1">Mode</label>
        <select
          id={`mode-${id}`}
          value={mode}
          onChange={(e) => setMode(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="append">Append</option>
          <option value="combine">Combine</option>
          <option value="sqlQuery">SQL Query</option>
          <option value="chooseBranch">Choose Branch</option>
        </select>
      </div>

      {renderModeFields()}

      <button
        className="w-full p-1 bg-teal-500 text-white text-xs rounded hover:bg-teal-600"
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
      color="teal" // Distinct color for merge operations
      nodeType="Merge"
      hasTargetHandle={true} // Merge nodes typically have multiple target handles, but BaseNode only supports one.
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}
