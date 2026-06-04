import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * RssFeedTriggerNode component.
 * This node acts as a trigger, initiating a workflow when a new item
 * is published in an RSS feed. It supports various polling schedules.
 */
export function RssFeedTriggerNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for the RSS feed URL
  const [feedUrl, setFeedUrl] = useState(data.config?.feedUrl || '');
  // State for the poll times mode
  const [pollMode, setPollMode] = useState(data.config?.pollMode || 'everyHour'); // 'everyHour', 'everyDay', 'everyWeek', 'everyMonth', 'everyX', 'custom'

  // States for 'Every Hour' mode
  const [minute, setMinute] = useState(data.config?.minute || 0);

  // States for 'Every Day', 'Every Week', 'Every Month' modes
  const [hour, setHour] = useState(data.config?.hour || 0);

  // States for 'Every Week' mode
  const [weekday, setWeekday] = useState(data.config?.weekday || 'monday'); // 'monday', 'tuesday', etc.

  // States for 'Every Month' mode
  const [dayOfMonth, setDayOfMonth] = useState(data.config?.dayOfMonth || 1);

  // States for 'Every X' mode
  const [value, setValue] = useState(data.config?.value || 1);
  const [unit, setUnit] = useState(data.config?.unit || 'minutes'); // 'minutes', 'hours'

  // States for 'Custom' mode
  const [cronExpression, setCronExpression] = useState(data.config?.cronExpression || '0 * * * *'); // Default: every hour

  /**
   * Saves the current configuration of the RSS Feed Trigger node.
   */
  const saveConfig = () => {
    let config: NodeData['config'] = { feedUrl, pollMode };

    switch (pollMode) {
      case 'everyHour':
        config = { ...config, minute };
        break;
      case 'everyDay':
        config = { ...config, hour, minute };
        break;
      case 'everyWeek':
        config = { ...config, hour, minute, weekday };
        break;
      case 'everyMonth':
        config = { ...config, hour, minute, dayOfMonth };
        break;
      case 'everyX':
        config = { ...config, value, unit };
        break;
      case 'custom':
        config = { ...config, cronExpression };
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
   * Renders poll time fields specific to the selected mode.
   */
  const renderPollModeFields = () => {
    switch (pollMode) {
      case 'everyHour':
        return (
          <div>
            <label htmlFor={`minute-${id}`} className="block text-xs font-medium mb-1">Minute of the hour (0-59)</label>
            <input
              id={`minute-${id}`}
              type="number"
              value={minute}
              onChange={(e) => setMinute(parseInt(e.target.value) || 0)}
              min="0"
              max="59"
              className="w-full p-1 text-xs border rounded"
            />
          </div>
        );
      case 'everyDay':
        return (
          <div className="flex space-x-2">
            <div className="flex-1">
              <label htmlFor={`hour-${id}`} className="block text-xs font-medium mb-1">Hour (0-23)</label>
              <input
                id={`hour-${id}`}
                type="number"
                value={hour}
                onChange={(e) => setHour(parseInt(e.target.value) || 0)}
                min="0"
                max="23"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div className="flex-1">
              <label htmlFor={`minute-${id}`} className="block text-xs font-medium mb-1">Minute (0-59)</label>
              <input
                id={`minute-${id}`}
                type="number"
                value={minute}
                onChange={(e) => setMinute(parseInt(e.target.value) || 0)}
                min="0"
                max="59"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
          </div>
        );
      case 'everyWeek':
        return (
          <div className="space-y-2">
            <div className="flex space-x-2">
              <div className="flex-1">
                <label htmlFor={`hour-${id}`} className="block text-xs font-medium mb-1">Hour (0-23)</label>
                <input
                  id={`hour-${id}`}
                  type="number"
                  value={hour}
                  onChange={(e) => setHour(parseInt(e.target.value) || 0)}
                  min="0"
                  max="23"
                  className="w-full p-1 text-xs border rounded"
                />
              </div>
              <div className="flex-1">
                <label htmlFor={`minute-${id}`} className="block text-xs font-medium mb-1">Minute (0-59)</label>
                <input
                  id={`minute-${id}`}
                  type="number"
                  value={minute}
                  onChange={(e) => setMinute(parseInt(e.target.value) || 0)}
                  min="0"
                  max="59"
                  className="w-full p-1 text-xs border rounded"
                />
              </div>
            </div>
            <div>
              <label htmlFor={`weekday-${id}`} className="block text-xs font-medium mb-1">Weekday</label>
              <select
                id={`weekday-${id}`}
                value={weekday}
                onChange={(e) => setWeekday(e.target.value)}
                className="w-full p-1 text-xs border rounded"
              >
                <option value="sunday">Sunday</option>
                <option value="monday">Monday</option>
                <option value="tuesday">Tuesday</option>
                <option value="wednesday">Wednesday</option>
                <option value="thursday">Thursday</option>
                <option value="friday">Friday</option>
                <option value="saturday">Saturday</option>
              </select>
            </div>
          </div>
        );
      case 'everyMonth':
        return (
          <div className="space-y-2">
            <div className="flex space-x-2">
              <div className="flex-1">
                <label htmlFor={`hour-${id}`} className="block text-xs font-medium mb-1">Hour (0-23)</label>
                <input
                  id={`hour-${id}`}
                  type="number"
                  value={hour}
                  onChange={(e) => setHour(parseInt(e.target.value) || 0)}
                  min="0"
                  max="23"
                  className="w-full p-1 text-xs border rounded"
                />
              </div>
              <div className="flex-1">
                <label htmlFor={`minute-${id}`} className="block text-xs font-medium mb-1">Minute (0-59)</label>
                <input
                  id={`minute-${id}`}
                  type="number"
                  value={minute}
                  onChange={(e) => setMinute(parseInt(e.target.value) || 0)}
                  min="0"
                  max="59"
                  className="w-full p-1 text-xs border rounded"
                />
              </div>
            </div>
            <div>
              <label htmlFor={`dayOfMonth-${id}`} className="block text-xs font-medium mb-1">Day of the Month (1-31)</label>
              <input
                id={`dayOfMonth-${id}`}
                type="number"
                value={dayOfMonth}
                onChange={(e) => setDayOfMonth(parseInt(e.target.value) || 1)}
                min="1"
                max="31"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
          </div>
        );
      case 'everyX':
        return (
          <div className="flex space-x-2">
            <div className="flex-1">
              <label htmlFor={`value-${id}`} className="block text-xs font-medium mb-1">Value</label>
              <input
                id={`value-${id}`}
                type="number"
                value={value}
                onChange={(e) => setValue(parseInt(e.target.value) || 1)}
                min="1"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div className="flex-1">
              <label htmlFor={`unit-${id}`} className="block text-xs font-medium mb-1">Unit</label>
              <select
                id={`unit-${id}`}
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full p-1 text-xs border rounded"
              >
                <option value="minutes">Minutes</option>
                <option value="hours">Hours</option>
              </select>
            </div>
          </div>
        );
      case 'custom':
        return (
          <div>
            <label htmlFor={`cronExpression-${id}`} className="block text-xs font-medium mb-1">Cron Expression</label>
            <input
              id={`cronExpression-${id}`}
              type="text"
              value={cronExpression}
              onChange={(e) => setCronExpression(e.target.value)}
              placeholder="e.g., 0 0 * * *"
              className="w-full p-1 text-xs border rounded font-mono"
            />
            <p className="text-xs text-gray-500 mt-1">
              Use a tool like <a href="https://crontab.guru/" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">crontab guru</a> to generate expressions.
            </p>
          </div>
        );
      default:
        return <p className="text-xs text-gray-500">Select a polling mode to configure.</p>;
    }
  };

  /**
   * Defines the content of the configuration panel for the RSS Feed Trigger node.
   */
  const configPanel = (
    <div className="space-y-3">
      <div>
        <label htmlFor={`feedUrl-${id}`} className="block text-xs font-medium mb-1">Feed URL</label>
        <input
          id={`feedUrl-${id}`}
          type="url"
          value={feedUrl}
          onChange={(e) => setFeedUrl(e.target.value)}
          placeholder="https://example.com/rss.xml"
          className="w-full p-1 text-xs border rounded"
        />
      </div>

      <div>
        <label htmlFor={`pollMode-${id}`} className="block text-xs font-medium mb-1">Poll Times Mode</label>
        <select
          id={`pollMode-${id}`}
          value={pollMode}
          onChange={(e) => setPollMode(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="everyHour">Every Hour</option>
          <option value="everyDay">Every Day</option>
          <option value="everyWeek">Every Week</option>
          <option value="everyMonth">Every Month</option>
          <option value="everyX">Every X</option>
          <option value="custom">Custom (Cron Expression)</option>
        </select>
      </div>

      {renderPollModeFields()}

      <button
        className="w-full p-1 bg-orange-500 text-white text-xs rounded hover:bg-orange-600"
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
      color="orange" // Distinct color for RSS triggers
      nodeType="RSS Feed Trigger"
      hasTargetHandle={false} // It's a trigger
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}
