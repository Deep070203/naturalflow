import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * ChatTriggerNode component.
 * This node acts as a trigger for workflows, activated by specific
 * messages or events in a chat platform (e.g., Slack, Discord, Telegram).
 * It requires configuration for the platform, keywords, and channels.
 */
export function ChatTriggerNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for the chat platform (e.g., 'slack', 'discord', 'telegram')
  const [platform, setPlatform] = useState(data.config?.platform || 'slack');
  // State for keywords or phrases that trigger the workflow
  const [keywords, setKeywords] = useState(data.config?.keywords || ''); // Comma-separated
  // State for specific channels or DMs to monitor
  const [channel, setChannel] = useState(data.config?.channel || '');
  // State for exact match vs. contains for keywords
  const [exactMatch, setExactMatch] = useState(data.config?.exactMatch || false);

  /**
   * Saves the current configuration of the Chat Trigger node.
   */
  const saveConfig = () => {
    data.config = { platform, keywords, channel, exactMatch };
    setNodes(nodes =>
      nodes.map(node =>
        node.id === id ? { ...node, data: { ...node.data } } : node
      )
    );
  };

  /**
   * Defines the content of the configuration panel for the Chat Trigger node.
   */
  const configPanel = (
    <div className="space-y-3">
      <div>
        <label htmlFor={`platform-${id}`} className="block text-xs font-medium mb-1">Chat Platform</label>
        <select
          id={`platform-${id}`}
          value={platform}
          onChange={(e) => setPlatform(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="slack">Slack</option>
          <option value="discord">Discord</option>
          <option value="telegram">Telegram</option>
          <option value="custom">Custom Webhook</option>
        </select>
      </div>

      <div>
        <label htmlFor={`keywords-${id}`} className="block text-xs font-medium mb-1">Trigger Keywords (comma-separated)</label>
        <input
          id={`keywords-${id}`}
          type="text"
          value={keywords}
          onChange={(e) => setKeywords(e.target.value)}
          placeholder="e.g., 'start workflow', 'process data'"
          className="w-full p-1 text-xs border rounded"
        />
        <p className="text-xs text-gray-500 mt-1">Leave empty to trigger on any message in selected channel.</p>
      </div>

      <div className="flex items-center">
        <input
          id={`exactMatch-${id}`}
          type="checkbox"
          checked={exactMatch}
          onChange={(e) => setExactMatch(e.target.checked)}
          className="mr-2"
        />
        <label htmlFor={`exactMatch-${id}`} className="text-xs font-medium">Exact match for keywords</label>
      </div>

      <div>
        <label htmlFor={`channel-${id}`} className="block text-xs font-medium mb-1">Channel/DM (optional)</label>
        <input
          id={`channel-${id}`}
          type="text"
          value={channel}
          onChange={(e) => setChannel(e.target.value)}
          placeholder="e.g., #general, @username"
          className="w-full p-1 text-xs border rounded"
        />
        <p className="text-xs text-gray-500 mt-1">Specific channel or direct message to listen to.</p>
      </div>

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
      color="teal" // Assigning a distinct color
      nodeType="Chat Trigger"
      hasTargetHandle={false} // It's a trigger, so no incoming connections
      hasSourceHandle={true}  // It initiates a flow
      configPanel={configPanel}
    />
  );
}