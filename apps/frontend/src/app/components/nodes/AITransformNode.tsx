import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * AITransformNode component.
 * This node applies AI models for data transformation tasks like summarization,
 * translation, or sentiment analysis. It requires a configuration panel
 * to specify the AI model, prompt, and input/output fields.
 */
export function AITransformNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for the AI model to use (e.g., 'text-davinci-003', 'gpt-4', 'gemini-pro')
  const [aiModel, setAiModel] = useState(data.config?.aiModel || 'gemini-pro');
  // State for the prompt or instruction for the AI model
  const [prompt, setPrompt] = useState(data.config?.prompt || '');
  // State for the input field from the previous node's data
  const [inputField, setInputField] = useState(data.config?.inputField || 'text');
  // State for the output field name where the transformed data will be stored
  const [outputField, setOutputField] = useState(data.config?.outputField || 'transformed_text');

  /**
   * Saves the current configuration of the AI Transform node.
   */
  const saveConfig = () => {
    data.config = { aiModel, prompt, inputField, outputField };
    setNodes(nodes =>
      nodes.map(node =>
        node.id === id ? { ...node, data: { ...node.data } } : node
      )
    );
  };

  /**
   * Defines the content of the configuration panel for the AI Transform node.
   */
  const configPanel = (
    <div className="space-y-3">
      <div>
        <label htmlFor={`aiModel-${id}`} className="block text-xs font-medium mb-1">AI Model</label>
        <input
          id={`aiModel-${id}`}
          type="text"
          value={aiModel}
          onChange={(e) => setAiModel(e.target.value)}
          placeholder="e.g., gemini-pro, gpt-4"
          className="w-full p-1 text-xs border rounded"
        />
      </div>

      <div>
        <label htmlFor={`prompt-${id}`} className="block text-xs font-medium mb-1">Prompt/Instruction</label>
        <textarea
          id={`prompt-${id}`}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., Summarize the following text:"
          rows={4}
          className="w-full p-1 text-xs border rounded"
        />
      </div>

      <div>
        <label htmlFor={`inputField-${id}`} className="block text-xs font-medium mb-1">Input Field</label>
        <input
          id={`inputField-${id}`}
          type="text"
          value={inputField}
          onChange={(e) => setInputField(e.target.value)}
          placeholder="e.g., 'body', 'content'"
          className="w-full p-1 text-xs border rounded"
        />
      </div>

      <div>
        <label htmlFor={`outputField-${id}`} className="block text-xs font-medium mb-1">Output Field</label>
        <input
          id={`outputField-${id}`}
          type="text"
          value={outputField}
          onChange={(e) => setOutputField(e.target.value)}
          placeholder="e.g., 'summary', 'translated_text'"
          className="w-full p-1 text-xs border rounded"
        />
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
      color="green" // Assigning a distinct color for this node type
      nodeType="AI Transform"
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}