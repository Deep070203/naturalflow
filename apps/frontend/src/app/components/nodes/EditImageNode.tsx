import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * EditImageNode component.
 * This node allows various manipulations and edits on image files.
 * The configuration panel is highly dynamic, changing based on the selected operation.
 *
 * NOTE: This implementation provides a simplified example for a few operations.
 * A complete implementation for all image operations and their parameters
 * would be significantly larger and require dedicated sub-components or
 * a more complex configuration rendering logic.
 */
export function EditImageNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for the main image operation
  const [operation, setOperation] = useState(data.config?.operation || 'blur');
  // State for the binary property name storing the image data
  const [imagePropertyName, setImagePropertyName] = useState(data.config?.imagePropertyName || 'data');
  // Common output options
  const [outputFileName, setOutputFileName] = useState(data.config?.outputFileName || 'image');
  const [outputFormat, setOutputFormat] = useState(data.config?.outputFormat || 'png');

  // Operation-specific states (example for a few operations)
  // Blur parameters
  const [blurStrength, setBlurStrength] = useState(data.config?.blurStrength || 0);
  const [blurSigma, setBlurSigma] = useState(data.config?.blurSigma || 0);

  // Border parameters
  const [borderWidth, setBorderWidth] = useState(data.config?.borderWidth || 1);
  const [borderHeight, setBorderHeight] = useState(data.config?.borderHeight || 1);
  const [borderColor, setBorderColor] = useState(data.config?.borderColor || '#000000');

  // Create parameters
  const [createBackgroundColor, setCreateBackgroundColor] = useState(data.config?.createBackgroundColor || '#FFFFFF');
  const [createImageWidth, setCreateImageWidth] = useState(data.config?.createImageWidth || 100);
  const [createImageHeight, setCreateImageHeight] = useState(data.config?.createImageHeight || 100);

  // Resize parameters
  const [resizeWidth, setResizeWidth] = useState(data.config?.resizeWidth || 100);
  const [resizeHeight, setResizeHeight] = useState(data.config?.resizeHeight || 100);
  const [resizeOption, setResizeOption] = useState(data.config?.resizeOption || 'ignoreAspectRatio');

  /**
   * Saves the current configuration of the Edit Image node.
   */
  const saveConfig = () => {
    let config: NodeData['config'] = {
      operation,
      imagePropertyName,
      outputFileName,
      outputFormat,
    };

    switch (operation) {
      case 'blur':
        config = { ...config, blurStrength, blurSigma };
        break;
      case 'border':
        config = { ...config, borderWidth, borderHeight, borderColor };
        break;
      case 'create':
        config = { ...config, createBackgroundColor, createImageWidth, createImageHeight };
        break;
      case 'resize':
        config = { ...config, resizeWidth, resizeHeight, resizeOption };
        break;
      // Add other operations here with their specific parameters
    }

    data.config = config;
    setNodes(nodes =>
      nodes.map(node =>
        node.id === id ? { ...node, data: { ...node.data } } : node
      )
    );
  };

  /**
   * Renders the configuration fields specific to the selected image operation.
   */
  const renderOperationFields = () => {
    switch (operation) {
      case 'blur':
        return (
          <>
            <div>
              <label htmlFor={`blurStrength-${id}`} className="block text-xs font-medium mb-1">Blur Strength (0-1000)</label>
              <input
                id={`blurStrength-${id}`}
                type="number"
                value={blurStrength}
                onChange={(e) => setBlurStrength(parseInt(e.target.value) || 0)}
                min="0"
                max="1000"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div>
              <label htmlFor={`blurSigma-${id}`} className="block text-xs font-medium mb-1">Sigma (0-1000)</label>
              <input
                id={`blurSigma-${id}`}
                type="number"
                value={blurSigma}
                onChange={(e) => setBlurSigma(parseInt(e.target.value) || 0)}
                min="0"
                max="1000"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
          </>
        );
      case 'border':
        return (
          <>
            <div className="flex space-x-2">
              <div className="flex-1">
                <label htmlFor={`borderWidth-${id}`} className="block text-xs font-medium mb-1">Border Width</label>
                <input
                  id={`borderWidth-${id}`}
                  type="number"
                  value={borderWidth}
                  onChange={(e) => setBorderWidth(parseInt(e.target.value) || 0)}
                  min="0"
                  className="w-full p-1 text-xs border rounded"
                />
              </div>
              <div className="flex-1">
                <label htmlFor={`borderHeight-${id}`} className="block text-xs font-medium mb-1">Border Height</label>
                <input
                  id={`borderHeight-${id}`}
                  type="number"
                  value={borderHeight}
                  onChange={(e) => setBorderHeight(parseInt(e.target.value) || 0)}
                  min="0"
                  className="w-full p-1 text-xs border rounded"
                />
              </div>
            </div>
            <div>
              <label htmlFor={`borderColor-${id}`} className="block text-xs font-medium mb-1">Border Color</label>
              <input
                id={`borderColor-${id}`}
                type="color" // Using color input for simplicity
                value={borderColor}
                onChange={(e) => setBorderColor(e.target.value)}
                className="w-full h-8 border rounded p-1"
              />
            </div>
          </>
        );
      case 'create':
        return (
          <>
            <div>
              <label htmlFor={`createBackgroundColor-${id}`} className="block text-xs font-medium mb-1">Background Color</label>
              <input
                id={`createBackgroundColor-${id}`}
                type="color"
                value={createBackgroundColor}
                onChange={(e) => setCreateBackgroundColor(e.target.value)}
                className="w-full h-8 border rounded p-1"
              />
            </div>
            <div className="flex space-x-2">
              <div className="flex-1">
                <label htmlFor={`createImageWidth-${id}`} className="block text-xs font-medium mb-1">Width</label>
                <input
                  id={`createImageWidth-${id}`}
                  type="number"
                  value={createImageWidth}
                  onChange={(e) => setCreateImageWidth(parseInt(e.target.value) || 0)}
                  min="1"
                  className="w-full p-1 text-xs border rounded"
                />
              </div>
              <div className="flex-1">
                <label htmlFor={`createImageHeight-${id}`} className="block text-xs font-medium mb-1">Height</label>
                <input
                  id={`createImageHeight-${id}`}
                  type="number"
                  value={createImageHeight}
                  onChange={(e) => setCreateImageHeight(parseInt(e.target.value) || 0)}
                  min="1"
                  className="w-full p-1 text-xs border rounded"
                />
              </div>
            </div>
          </>
        );
      case 'resize':
        return (
          <>
            <div className="flex space-x-2">
              <div className="flex-1">
                <label htmlFor={`resizeWidth-${id}`} className="block text-xs font-medium mb-1">Width</label>
                <input
                  id={`resizeWidth-${id}`}
                  type="number"
                  value={resizeWidth}
                  onChange={(e) => setResizeWidth(parseInt(e.target.value) || 0)}
                  min="1"
                  className="w-full p-1 text-xs border rounded"
                />
              </div>
              <div className="flex-1">
                <label htmlFor={`resizeHeight-${id}`} className="block text-xs font-medium mb-1">Height</label>
                <input
                  id={`resizeHeight-${id}`}
                  type="number"
                  value={resizeHeight}
                  onChange={(e) => setResizeHeight(parseInt(e.target.value) || 0)}
                  min="1"
                  className="w-full p-1 text-xs border rounded"
                />
              </div>
            </div>
            <div>
              <label htmlFor={`resizeOption-${id}`} className="block text-xs font-medium mb-1">Option</label>
              <select
                id={`resizeOption-${id}`}
                value={resizeOption}
                onChange={(e) => setResizeOption(e.target.value)}
                className="w-full p-1 text-xs border rounded"
              >
                <option value="ignoreAspectRatio">Ignore Aspect Ratio</option>
                <option value="maximumArea">Maximum Area</option>
                <option value="minimumArea">Minimum Area</option>
                <option value="onlyIfLarger">Only if Larger</option>
                <option value="onlyIfSmaller">Only if Smaller</option>
                <option value="percent">Percent</option>
              </select>
            </div>
          </>
        );
      // Add more cases for other operations here
      default:
        return <p className="text-xs text-gray-500">No specific parameters for this operation.</p>;
    }
  };

  /**
   * Defines the content of the configuration panel for the Edit Image node.
   */
  const configPanel = (
    <div className="space-y-3">
      <div>
        <label htmlFor={`imagePropertyName-${id}`} className="block text-xs font-medium mb-1">Image Property Name</label>
        <input
          id={`imagePropertyName-${id}`}
          type="text"
          value={imagePropertyName}
          onChange={(e) => setImagePropertyName(e.target.value)}
          placeholder="e.g., 'imageFile', 'binaryData'"
          className="w-full p-1 text-xs border rounded"
        />
        <p className="text-xs text-gray-500 mt-1">The field containing the image data from previous nodes.</p>
      </div>

      <div>
        <label htmlFor={`operation-${id}`} className="block text-xs font-medium mb-1">Operation</label>
        <select
          id={`operation-${id}`}
          value={operation}
          onChange={(e) => setOperation(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="blur">Blur</option>
          <option value="border">Border</option>
          <option value="composite">Composite</option>
          <option value="create">Create</option>
          <option value="crop">Crop</option>
          <option value="draw">Draw</option>
          <option value="getInformation">Get Information</option>
          <option value="multiStep">Multi Step</option>
          <option value="resize">Resize</option>
          <option value="rotate">Rotate</option>
          <option value="shear">Shear</option>
          <option value="addText">Add Text</option>
          <option value="transparent">Make Transparent</option>
        </select>
      </div>

      {renderOperationFields()}

      {/* Common Node Options */}
      <hr className="my-2 border-gray-200" />
      <h4 className="text-sm font-medium">Output Options</h4>
      <div>
        <label htmlFor={`outputFileName-${id}`} className="block text-xs font-medium mb-1">Output File Name</label>
        <input
          id={`outputFileName-${id}`}
          type="text"
          value={outputFileName}
          onChange={(e) => setOutputFileName(e.target.value)}
          placeholder="e.g., 'edited_image'"
          className="w-full p-1 text-xs border rounded"
        />
      </div>
      <div>
        <label htmlFor={`outputFormat-${id}`} className="block text-xs font-medium mb-1">Output Format</label>
        <select
          id={`outputFormat-${id}`}
          value={outputFormat}
          onChange={(e) => setOutputFormat(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="bmp">BMP</option>
          <option value="gif">GIF</option>
          <option value="jpeg">JPEG</option>
          <option value="png">PNG</option>
          <option value="tiff">TIFF</option>
          <option value="webp">WebP</option>
        </select>
      </div>

      <button
        className="w-full p-1 bg-pink-500 text-white text-xs rounded hover:bg-pink-600"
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
      color="pink" // Distinct color for image manipulation
      nodeType="Edit Image"
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}