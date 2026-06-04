import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * HTMLNode component.
 * This node provides operations for generating HTML templates, extracting content from HTML,
 * and converting data to HTML tables.
 */
export function HTMLNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for the main HTML operation
  const [operation, setOperation] = useState(data.config?.operation || 'generateHtmlTemplate');

  // States for 'Generate HTML Template'
  const [htmlTemplate, setHtmlTemplate] = useState(data.config?.htmlTemplate || '<html>\n  <head>\n    <title>My Template</title>\n  </head>\n  <body>\n    <h1>Hello, {{ $json.name }}!</h1>\n  </body>\n</html>');

  // States for 'Extract HTML Content'
  const [sourceDataType, setSourceDataType] = useState(data.config?.sourceDataType || 'json'); // 'json' or 'binary'
  const [jsonProperty, setJsonProperty] = useState(data.config?.jsonProperty || 'htmlContent');
  const [inputBinaryField, setInputBinaryField] = useState(data.config?.inputBinaryField || 'data');
  // Array of { key, cssSelector, returnValue, attribute, skipSelectors, returnArray }
  const [extractionValues, setExtractionValues] = useState(data.config?.extractionValues || [{ key: '', cssSelector: '', returnValue: 'text', attribute: '', skipSelectors: '', returnArray: false }]);
  const [trimValues, setTrimValues] = useState(data.config?.trimValues ?? true);
  const [cleanUpText, setCleanUpText] = useState(data.config?.cleanUpText ?? true);

  // States for 'Convert to HTML Table'
  const [capitalizeHeaders, setCapitalizeHeaders] = useState(data.config?.capitalizeHeaders ?? true);
  const [customStyling, setCustomStyling] = useState(data.config?.customStyling ?? false);
  const [caption, setCaption] = useState(data.config?.caption || '');
  const [tableAttributes, setTableAttributes] = useState(data.config?.tableAttributes || '');
  const [headerAttributes, setHeaderAttributes] = useState(data.config?.headerAttributes || '');
  const [rowAttributes, setRowAttributes] = useState(data.config?.rowAttributes || '');
  const [cellAttributes, setCellAttributes] = useState(data.config?.cellAttributes || '');

  /**
   * Adds a new empty extraction value row.
   */
  const addExtractionValue = () => {
    setExtractionValues([...extractionValues, { key: '', cssSelector: '', returnValue: 'text', attribute: '', skipSelectors: '', returnArray: false }]);
  };

  /**
   * Updates a specific extraction value field.
   */
  const updateExtractionValue = (index: number, type: 'key' | 'cssSelector' | 'returnValue' | 'attribute' | 'skipSelectors' | 'returnArray', e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const newValues = [...extractionValues];
    if (type === 'returnArray') {
      newValues[index][type] = (e.target as HTMLInputElement).checked;
    } else {
      newValues[index][type] = e.target.value;
    }
    setExtractionValues(newValues);
  };

  /**
   * Removes an extraction value row.
   */
  const removeExtractionValue = (index: number) => {
    const newValues = extractionValues.filter((_, i) => i !== index);
    setExtractionValues(newValues);
  };

  /**
   * Saves the current configuration of the HTML node.
   */
  const saveConfig = () => {
    let config: NodeData['config'] = { operation };

    switch (operation) {
      case 'generateHtmlTemplate':
        config = { ...config, htmlTemplate };
        break;
      case 'extractHtmlContent':
        config = { ...config, sourceDataType, extractionValues, trimValues, cleanUpText };
        if (sourceDataType === 'json') {
          config = { ...config, jsonProperty };
        } else { // binary
          config = { ...config, inputBinaryField };
        }
        break;
      case 'convertToHtmlTable':
        config = { ...config, capitalizeHeaders, customStyling };
        if (customStyling) {
          config = { ...config, caption, tableAttributes, headerAttributes, rowAttributes, cellAttributes };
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
   * Renders operation-specific fields for the HTML node.
   */
  const renderOperationFields = () => {
    switch (operation) {
      case 'generateHtmlTemplate':
        return (
            <>
            <div>
                <label htmlFor={`htmlTemplate-${id}`} className="block text-xs font-medium mb-1">HTML Template</label>
                <textarea
                id={`htmlTemplate-${id}`}
                value={htmlTemplate}
                onChange={(e) => setHtmlTemplate(e.target.value)}
                placeholder="<html>...</html>"
                rows={15}
                className="w-full p-1 text-xs border rounded font-mono resize-y"
                />
                <p className="text-xs text-gray-500 mt-1">
                You can include standard HTML, CSS, JavaScript (not executed by naturalflow), and expressions (e.g., ).
                </p>
            </div>
          </>
          
        );
      case 'extractHtmlContent':
        return (
          <>
            <div>
              <label htmlFor={`sourceDataType-${id}`} className="block text-xs font-medium mb-1">Source Data</label>
              <select
                id={`sourceDataType-${id}`}
                value={sourceDataType}
                onChange={(e) => setSourceDataType(e.target.value)}
                className="w-full p-1 text-xs border rounded"
              >
                <option value="json">JSON</option>
                <option value="binary">Binary</option>
              </select>
            </div>
            {sourceDataType === 'json' ? (
              <div>
                <label htmlFor={`jsonProperty-${id}`} className="block text-xs font-medium mb-1">JSON Property</label>
                <input
                  id={`jsonProperty-${id}`}
                  type="text"
                  value={jsonProperty}
                  onChange={(e) => setJsonProperty(e.target.value)}
                  placeholder="e.g., 'htmlContent'"
                  className="w-full p-1 text-xs border rounded"
                />
              </div>
            ) : (
              <div>
                <label htmlFor={`inputBinaryField-${id}`} className="block text-xs font-medium mb-1">Input Binary Field</label>
                <input
                  id={`inputBinaryField-${id}`}
                  type="text"
                  value={inputBinaryField}
                  onChange={(e) => setInputBinaryField(e.target.value)}
                  placeholder="e.g., 'data'"
                  className="w-full p-1 text-xs border rounded"
                />
              </div>
            )}

            <h5 className="text-xs font-medium mt-3">Extraction Values</h5>
            <div className="space-y-2">
              {extractionValues.map((val, index) => (
                <div key={index} className="border p-2 rounded relative">
                  <button
                    onClick={() => removeExtractionValue(index)}
                    className="absolute top-1 right-1 p-0.5 text-xs text-red-500 hover:text-red-700"
                  >
                    ×
                  </button>
                  <div className="mb-1">
                    <label className="block text-xs font-medium mb-0.5">Key</label>
                    <input
                      type="text"
                      value={val.key}
                      onChange={(e) => updateExtractionValue(index, 'key', e)}
                      placeholder="Output Key Name"
                      className="w-full p-1 text-xs border rounded"
                    />
                  </div>
                  <div className="mb-1">
                    <label className="block text-xs font-medium mb-0.5">CSS Selector</label>
                    <input
                      type="text"
                      value={val.cssSelector}
                      onChange={(e) => updateExtractionValue(index, 'cssSelector', e)}
                      placeholder="e.g., 'div.content p'"
                      className="w-full p-1 text-xs border rounded"
                    />
                  </div>
                  <div className="mb-1">
                    <label className="block text-xs font-medium mb-0.5">Return Value</label>
                    <select
                      value={val.returnValue}
                      onChange={(e) => updateExtractionValue(index, 'returnValue', e)}
                      className="w-full p-1 text-xs border rounded"
                    >
                      <option value="attribute">Attribute</option>
                      <option value="html">HTML</option>
                      <option value="text">Text</option>
                      <option value="value">Value</option>
                    </select>
                  </div>
                  {val.returnValue === 'attribute' && (
                    <div className="mb-1">
                      <label className="block text-xs font-medium mb-0.5">Attribute Name</label>
                      <input
                        type="text"
                        value={val.attribute}
                        onChange={(e) => updateExtractionValue(index, 'attribute', e)}
                        placeholder="e.g., 'href', 'class'"
                        className="w-full p-1 text-xs border rounded"
                      />
                    </div>
                  )}
                  {val.returnValue === 'text' && (
                    <div className="mb-1">
                      <label className="block text-xs font-medium mb-0.5">Skip Selectors (comma-separated)</label>
                      <input
                        type="text"
                        value={val.skipSelectors}
                        onChange={(e) => updateExtractionValue(index, 'skipSelectors', e)}
                        placeholder="e.g., 'script, style'"
                        className="w-full p-1 text-xs border rounded"
                      />
                    </div>
                  )}
                  <div className="flex items-center mt-1">
                    <input
                      type="checkbox"
                      checked={val.returnArray}
                      onChange={(e) => updateExtractionValue(index, 'returnArray', e)}
                      className="mr-2"
                    />
                    <label className="text-xs font-medium">Return Array (if multiple matches)</label>
                  </div>
                </div>
              ))}
              <button
                onClick={addExtractionValue}
                className="w-full p-1 border border-dashed text-xs rounded hover:bg-gray-100"
              >
                + Add Extraction Value
              </button>
            </div>

            <div className="flex items-center mt-3">
              <input
                id={`trimValues-${id}`}
                type="checkbox"
                checked={trimValues}
                onChange={(e) => setTrimValues(e.target.checked)}
                className="mr-2"
              />
              <label htmlFor={`trimValues-${id}`} className="text-xs font-medium">Trim Values</label>
            </div>
            <div className="flex items-center">
              <input
                id={`cleanUpText-${id}`}
                type="checkbox"
                checked={cleanUpText}
                onChange={(e) => setCleanUpText(e.target.checked)}
                className="mr-2"
              />
              <label htmlFor={`cleanUpText-${id}`} className="text-xs font-medium">Clean Up Text</label>
            </div>
          </>
        );
      case 'convertToHtmlTable':
        return (
          <>
            <div className="flex items-center">
              <input
                id={`capitalizeHeaders-${id}`}
                type="checkbox"
                checked={capitalizeHeaders}
                onChange={(e) => setCapitalizeHeaders(e.target.checked)}
                className="mr-2"
              />
              <label htmlFor={`capitalizeHeaders-${id}`} className="text-xs font-medium">Capitalize Headers</label>
            </div>
            <div className="flex items-center">
              <input
                id={`customStyling-${id}`}
                type="checkbox"
                checked={customStyling}
                onChange={(e) => setCustomStyling(e.target.checked)}
                className="mr-2"
              />
              <label htmlFor={`customStyling-${id}`} className="text-xs font-medium">Custom Styling</label>
            </div>

            {customStyling && (
              <div className="space-y-2 ml-4 border-l pl-3">
                <div>
                  <label htmlFor={`caption-${id}`} className="block text-xs font-medium mb-1">Caption</label>
                  <input
                    id={`caption-${id}`}
                    type="text"
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder="Table Caption"
                    className="w-full p-1 text-xs border rounded"
                  />
                </div>
                <div>
                  <label htmlFor={`tableAttributes-${id}`} className="block text-xs font-medium mb-1">Table Attributes</label>
                  <input
                    id={`tableAttributes-${id}`}
                    type="text"
                    value={tableAttributes}
                    onChange={(e) => setTableAttributes(e.target.value)}
                    placeholder="e.g., 'class=&quot;my-table&quot; style=&quot;width:100%&quot;'"
                    className="w-full p-1 text-xs border rounded"
                  />
                </div>
                <div>
                  <label htmlFor={`headerAttributes-${id}`} className="block text-xs font-medium mb-1">Header Attributes</label>
                  <input
                    id={`headerAttributes-${id}`}
                    type="text"
                    value={headerAttributes}
                    onChange={(e) => setHeaderAttributes(e.target.value)}
                    placeholder="e.g., 'style=&quot;background-color: #eee;&quot;'"
                    className="w-full p-1 text-xs border rounded"
                  />
                </div>
                <div>
                  <label htmlFor={`rowAttributes-${id}`} className="block text-xs font-medium mb-1">Row Attributes</label>
                  <input
                    id={`rowAttributes-${id}`}
                    type="text"
                    value={rowAttributes}
                    onChange={(e) => setRowAttributes(e.target.value)}
                    placeholder="e.g., 'class=&quot;data-row&quot;'"
                    className="w-full p-1 text-xs border rounded"
                  />
                </div>
                <div>
                  <label htmlFor={`cellAttributes-${id}`} className="block text-xs font-medium mb-1">Cell Attributes</label>
                  <input
                    id={`cellAttributes-${id}`}
                    type="text"
                    value={cellAttributes}
                    onChange={(e) => setCellAttributes(e.target.value)}
                    placeholder="e.g., 'style=&quot;padding: 8px;&quot;'"
                    className="w-full p-1 text-xs border rounded"
                  />
                </div>
              </div>
            )}
          </>
        );
      default:
        return <p className="text-xs text-gray-500">Select an operation to configure.</p>;
    }
  };

  /**
   * Defines the content of the configuration panel for the HTML node.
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
          <option value="generateHtmlTemplate">Generate HTML template</option>
          <option value="extractHtmlContent">Extract HTML content</option>
          <option value="convertToHtmlTable">Convert to HTML Table</option>
        </select>
      </div>

      {renderOperationFields()}

      <button
        className="w-full p-1 bg-purple-500 text-white text-xs rounded hover:bg-purple-600"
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
      color="purple" // Distinct color for HTML operations
      nodeType="HTML"
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}
