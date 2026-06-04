import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * XMLNode component.
 * This node allows converting data between JSON and XML formats,
 * with various options to control the conversion process.
 */
export function XMLNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for the conversion mode: 'jsonToXml' or 'xmlToJson'
  const [mode, setMode] = useState(data.config?.mode || 'jsonToXml');
  // State for the property name containing the data to convert
  const [propertyName, setPropertyName] = useState(data.config?.propertyName || 'data');

  // Common Node Options
  const [attributeKey, setAttributeKey] = useState(data.config?.attributeKey || '$');
  const [characterKey, setCharacterKey] = useState(data.config?.characterKey || '_');

  // JSON to XML options
  const [allowSurrogateChars, setAllowSurrogateChars] = useState(data.config?.allowSurrogateChars ?? false);
  const [cdata, setCdata] = useState(data.config?.cdata ?? false);
  const [headless, setHeadless] = useState(data.config?.headless ?? false);
  const [rootName, setRootName] = useState(data.config?.rootName || 'root');

  // XML to JSON options
  const [explicitArray, setExplicitArray] = useState(data.config?.explicitArray ?? false);
  const [explicitRoot, setExplicitRoot] = useState(data.config?.explicitRoot ?? false);
  const [ignoreAttributes, setIgnoreAttributes] = useState(data.config?.ignoreAttributes ?? false);
  const [mergeAttributes, setMergeAttributes] = useState(data.config?.mergeAttributes ?? false);
  const [normalize, setNormalize] = useState(data.config?.normalize ?? false);
  const [normalizeTags, setNormalizeTags] = useState(data.config?.normalizeTags ?? false);
  const [trim, setTrim] = useState(data.config?.trim ?? false);

  /**
   * Saves the current configuration of the XML node.
   */
  const saveConfig = () => {
    let config: NodeData['config'] = {
      mode,
      propertyName,
      attributeKey,
      characterKey,
    };

    if (mode === 'jsonToXml') {
      config = { ...config, allowSurrogateChars, cdata, headless, rootName };
    } else { // xmlToJson
      config = { ...config, explicitArray, explicitRoot, ignoreAttributes, mergeAttributes, normalize, normalizeTags, trim };
    }

    data.config = config;
    setNodes(nodes =>
      nodes.map(node =>
        node.id === id ? { ...node, data: { ...node.data } } : node
      )
    );
  };

  /**
   * Renders mode-specific options for the XML node.
   */
  const renderModeOptions = () => {
    if (mode === 'jsonToXml') {
      return (
        <>
          <h5 className="text-xs font-medium mt-3">JSON to XML Options</h5>
          <div className="flex items-center">
            <input
              id={`allowSurrogateChars-${id}`}
              type="checkbox"
              checked={allowSurrogateChars}
              onChange={(e) => setAllowSurrogateChars(e.target.checked)}
              className="mr-2"
            />
            <label htmlFor={`allowSurrogateChars-${id}`} className="text-xs font-medium">Allow Surrogate Chars</label>
          </div>
          <div className="flex items-center">
            <input
              id={`cdata-${id}`}
              type="checkbox"
              checked={cdata}
              onChange={(e) => setCdata(e.target.checked)}
              className="mr-2"
            />
            <label htmlFor={`cdata-${id}`} className="text-xs font-medium">Wrap Text in CDATA (if required)</label>
          </div>
          <div className="flex items-center">
            <input
              id={`headless-${id}`}
              type="checkbox"
              checked={headless}
              onChange={(e) => setHeadless(e.target.checked)}
              className="mr-2"
            />
            <label htmlFor={`headless-${id}`} className="text-xs font-medium">Omit XML Header (Headless)</label>
          </div>
          <div>
            <label htmlFor={`rootName-${id}`} className="block text-xs font-medium mb-1">Root Name</label>
            <input
              id={`rootName-${id}`}
              type="text"
              value={rootName}
              onChange={(e) => setRootName(e.target.value)}
              placeholder="e.g., root"
              className="w-full p-1 text-xs border rounded"
            />
          </div>
        </>
      );
    } else { // xmlToJson
      return (
        <>
          <h5 className="text-xs font-medium mt-3">XML to JSON Options</h5>
          <div className="flex items-center">
            <input
              id={`explicitArray-${id}`}
              type="checkbox"
              checked={explicitArray}
              onChange={(e) => setExplicitArray(e.target.checked)}
              className="mr-2"
            />
            <label htmlFor={`explicitArray-${id}`} className="text-xs font-medium">Explicit Array (Always put child nodes in array)</label>
          </div>
          <div className="flex items-center">
            <input
              id={`explicitRoot-${id}`}
              type="checkbox"
              checked={explicitRoot}
              onChange={(e) => setExplicitRoot(e.target.checked)}
              className="mr-2"
            />
            <label htmlFor={`explicitRoot-${id}`} className="text-xs font-medium">Explicit Root (Get root node in result)</label>
          </div>
          <div className="flex items-center">
            <input
              id={`ignoreAttributes-${id}`}
              type="checkbox"
              checked={ignoreAttributes}
              onChange={(e) => setIgnoreAttributes(e.target.checked)}
              className="mr-2"
            />
            <label htmlFor={`ignoreAttributes-${id}`} className="text-xs font-medium">Ignore Attributes (Only create text nodes)</label>
          </div>
          <div className="flex items-center">
            <input
              id={`mergeAttributes-${id}`}
              type="checkbox"
              checked={mergeAttributes}
              onChange={(e) => setMergeAttributes(e.target.checked)}
              className="mr-2"
            />
            <label htmlFor={`mergeAttributes-${id}`} className="text-xs font-medium">Merge Attributes (with parent properties)</label>
          </div>
          <div className="flex items-center">
            <input
              id={`normalize-${id}`}
              type="checkbox"
              checked={normalize}
              onChange={(e) => setNormalize(e.target.checked)}
              className="mr-2"
            />
            <label htmlFor={`normalize-${id}`} className="text-xs font-medium">Normalize (Trim whitespaces inside text nodes)</label>
          </div>
          <div className="flex items-center">
            <input
              id={`normalizeTags-${id}`}
              type="checkbox"
              checked={normalizeTags}
              onChange={(e) => setNormalizeTags(e.target.checked)}
              className="mr-2"
            />
            <label htmlFor={`normalizeTags-${id}`} className="text-xs font-medium">Normalize Tags (to lowercase)</label>
          </div>
          <div className="flex items-center">
            <input
              id={`trim-${id}`}
              type="checkbox"
              checked={trim}
              onChange={(e) => setTrim(e.target.checked)}
              className="mr-2"
            />
            <label htmlFor={`trim-${id}`} className="text-xs font-medium">Trim (Whitespace at beginning/end of text nodes)</label>
          </div>
        </>
      );
    }
  };

  /**
   * Defines the content of the configuration panel for the XML node.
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
          <option value="jsonToXml">JSON to XML</option>
          <option value="xmlToJson">XML to JSON</option>
        </select>
      </div>

      <div>
        <label htmlFor={`propertyName-${id}`} className="block text-xs font-medium mb-1">Property Name</label>
        <input
          id={`propertyName-${id}`}
          type="text"
          value={propertyName}
          onChange={(e) => setPropertyName(e.target.value)}
          placeholder="e.g., 'data', 'xmlString'"
          className="w-full p-1 text-xs border rounded"
        />
        <p className="text-xs text-gray-500 mt-1">The property containing the data to convert.</p>
      </div>

      <hr className="my-2 border-gray-200" />
      <h4 className="text-sm font-medium">Common Options</h4>
      <div>
        <label htmlFor={`attributeKey-${id}`} className="block text-xs font-medium mb-1">Attribute Key</label>
        <input
          id={`attributeKey-${id}`}
          type="text"
          value={attributeKey}
          onChange={(e) => setAttributeKey(e.target.value)}
          placeholder="e.g., $, _attr"
          className="w-full p-1 text-xs border rounded"
        />
        <p className="text-xs text-gray-500 mt-1">Prefix for accessing attributes. Default is `$`.</p>
      </div>
      <div>
        <label htmlFor={`characterKey-${id}`} className="block text-xs font-medium mb-1">Character Key</label>
        <input
          id={`characterKey-${id}`}
          type="text"
          value={characterKey}
          onChange={(e) => setCharacterKey(e.target.value)}
          placeholder="e.g., _, #text"
          className="w-full p-1 text-xs border rounded"
        />
        <p className="text-xs text-gray-500 mt-1">Prefix for accessing character content. Default is `_`.</p>
      </div>

      {renderModeOptions()}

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
      color="green" // Distinct color for data conversion
      nodeType="XML"
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}
