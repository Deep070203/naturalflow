import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

// Define the interface for a single trigger rule
interface TriggerRule {
  id: string; // Unique ID for React key prop
  triggerInterval: 'seconds' | 'minutes' | 'hours' | 'days' | 'weeks' | 'months' | 'custom';
  secondsBetweenTriggers?: number;
  minutesBetweenTriggers?: number;
  hoursBetweenTriggers?: number;
  daysBetweenTriggers?: number;
  weeksBetweenTriggers?: number;
  monthsBetweenTriggers?: number;
  triggerAtMinute?: number;
  triggerAtHour?: number;
  triggerOnWeekdays?: string[];
  triggerAtDayOfMonth?: number;
  cronExpression?: string;
}

/**
 * ScheduleTriggerNode component.
 * This node allows scheduling workflows to run at fixed intervals and times,
 * similar to a cron job. It supports multiple configurable trigger rules.
 */
export function ScheduleTriggerNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for an array of trigger rules
  const [triggerRules, setTriggerRules] = useState<TriggerRule[]>(
    data.config?.triggerRules || [{ id: crypto.randomUUID(), triggerInterval: 'hours', hoursBetweenTriggers: 1, triggerAtMinute: 0 }]
  );

  /**
   * Adds a new default trigger rule.
   */
  const addTriggerRule = () => {
    setTriggerRules([
      ...triggerRules,
      { id: crypto.randomUUID(), triggerInterval: 'hours', hoursBetweenTriggers: 1, triggerAtMinute: 0 }
    ]);
  };

  /**
   * Updates a specific property of a trigger rule.
   */
  const updateTriggerRule = (index: number, key: keyof TriggerRule, value: any) => {
    const newRules = [...triggerRules];
    // Special handling for triggerInterval change to reset other fields
    if (key === 'triggerInterval') {
      const newRule: TriggerRule = { id: newRules[index].id, triggerInterval: value as TriggerRule['triggerInterval'] };
      // Set default values based on new interval type
      switch (value) {
        case 'seconds':
          newRule.secondsBetweenTriggers = 30;
          break;
        case 'minutes':
          newRule.minutesBetweenTriggers = 5;
          break;
        case 'hours':
          newRule.hoursBetweenTriggers = 1;
          newRule.triggerAtMinute = 0;
          break;
        case 'days':
          newRule.daysBetweenTriggers = 1;
          newRule.triggerAtHour = 9;
          newRule.triggerAtMinute = 0;
          break;
        case 'weeks':
          newRule.weeksBetweenTriggers = 1;
          newRule.triggerOnWeekdays = ['monday'];
          newRule.triggerAtHour = 9;
          newRule.triggerAtMinute = 0;
          break;
        case 'months':
          newRule.monthsBetweenTriggers = 1;
          newRule.triggerAtDayOfMonth = 1;
          newRule.triggerAtHour = 9;
          newRule.triggerAtMinute = 0;
          break;
        case 'custom':
          newRule.cronExpression = '0 0 * * *';
          break;
      }
      newRules[index] = newRule;
    } else {
      (newRules[index] as any)[key] = value;
    }
    setTriggerRules(newRules);
  };

  /**
   * Removes a trigger rule.
   */
  const removeTriggerRule = (index: number) => {
    const newRules = triggerRules.filter((_, i) => i !== index);
    setTriggerRules(newRules);
  };

  /**
   * Saves the current configuration of the Schedule Trigger node.
   */
  const saveConfig = () => {
    data.config = { triggerRules };
    setNodes(nodes =>
      nodes.map(node =>
        node.id === id ? { ...node, data: { ...node.data } } : node
      )
    );
  };

  /**
   * Renders fields specific to a single trigger rule's interval type.
   */
  const renderTriggerRuleFields = (rule: TriggerRule, index: number) => {
    const commonHourMinuteFields = (
      <>
        <div className="flex-1">
          <label htmlFor={`rule-hour-${index}-${id}`} className="block text-xs font-medium mb-1">Hour (0-23)</label>
          <input
            id={`rule-hour-${index}-${id}`}
            type="number"
            value={rule.triggerAtHour ?? ''}
            onChange={(e) => updateTriggerRule(index, 'triggerAtHour', parseInt(e.target.value) || 0)}
            min="0"
            max="23"
            className="w-full p-1 text-xs border rounded"
          />
        </div>
        <div className="flex-1">
          <label htmlFor={`rule-minute-${index}-${id}`} className="block text-xs font-medium mb-1">Minute (0-59)</label>
          <input
            id={`rule-minute-${index}-${id}`}
            type="number"
            value={rule.triggerAtMinute ?? ''}
            onChange={(e) => updateTriggerRule(index, 'triggerAtMinute', parseInt(e.target.value) || 0)}
            min="0"
            max="59"
            className="w-full p-1 text-xs border rounded"
          />
        </div>
      </>
    );

    switch (rule.triggerInterval) {
      case 'seconds':
        return (
          <div>
            <label htmlFor={`rule-seconds-${index}-${id}`} className="block text-xs font-medium mb-1">Seconds Between Triggers</label>
            <input
              id={`rule-seconds-${index}-${id}`}
              type="number"
              value={rule.secondsBetweenTriggers ?? ''}
              onChange={(e) => updateTriggerRule(index, 'secondsBetweenTriggers', parseInt(e.target.value) || 0)}
              min="1"
              className="w-full p-1 text-xs border rounded"
            />
          </div>
        );
      case 'minutes':
        return (
          <div>
            <label htmlFor={`rule-minutes-${index}-${id}`} className="block text-xs font-medium mb-1">Minutes Between Triggers</label>
            <input
              id={`rule-minutes-${index}-${id}`}
              type="number"
              value={rule.minutesBetweenTriggers ?? ''}
              onChange={(e) => updateTriggerRule(index, 'minutesBetweenTriggers', parseInt(e.target.value) || 0)}
              min="1"
              className="w-full p-1 text-xs border rounded"
            />
          </div>
        );
      case 'hours':
        return (
          <div className="flex space-x-2">
            <div className="flex-1">
              <label htmlFor={`rule-hours-${index}-${id}`} className="block text-xs font-medium mb-1">Hours Between Triggers</label>
              <input
                id={`rule-hours-${index}-${id}`}
                type="number"
                value={rule.hoursBetweenTriggers ?? ''}
                onChange={(e) => updateTriggerRule(index, 'hoursBetweenTriggers', parseInt(e.target.value) || 0)}
                min="1"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            {commonHourMinuteFields}
          </div>
        );
      case 'days':
        return (
          <div className="space-y-2">
            <div>
              <label htmlFor={`rule-days-${index}-${id}`} className="block text-xs font-medium mb-1">Days Between Triggers</label>
              <input
                id={`rule-days-${index}-${id}`}
                type="number"
                value={rule.daysBetweenTriggers ?? ''}
                onChange={(e) => updateTriggerRule(index, 'daysBetweenTriggers', parseInt(e.target.value) || 0)}
                min="1"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div className="flex space-x-2">
              {commonHourMinuteFields}
            </div>
          </div>
        );
      case 'weeks':
        const weekdays = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
        return (
          <div className="space-y-2">
            <div>
              <label htmlFor={`rule-weeks-${index}-${id}`} className="block text-xs font-medium mb-1">Weeks Between Triggers</label>
              <input
                id={`rule-weeks-${index}-${id}`}
                type="number"
                value={rule.weeksBetweenTriggers ?? ''}
                onChange={(e) => updateTriggerRule(index, 'weeksBetweenTriggers', parseInt(e.target.value) || 0)}
                min="1"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Trigger on Weekdays</label>
              <div className="flex flex-wrap gap-1">
                {weekdays.map(day => (
                  <label key={day} className="flex items-center text-xs">
                    <input
                      type="checkbox"
                      checked={rule.triggerOnWeekdays?.includes(day) || false}
                      onChange={(e) => {
                        const currentDays = rule.triggerOnWeekdays || [];
                        if (e.target.checked) {
                          updateTriggerRule(index, 'triggerOnWeekdays', [...currentDays, day]);
                        } else {
                          updateTriggerRule(index, 'triggerOnWeekdays', currentDays.filter(d => d !== day));
                        }
                      }}
                      className="mr-1"
                    />
                    {day.charAt(0).toUpperCase() + day.slice(1)}
                  </label>
                ))}
              </div>
            </div>
            <div className="flex space-x-2">
              {commonHourMinuteFields}
            </div>
          </div>
        );
      case 'months':
        return (
          <div className="space-y-2">
            <div>
              <label htmlFor={`rule-months-${index}-${id}`} className="block text-xs font-medium mb-1">Months Between Triggers</label>
              <input
                id={`rule-months-${index}-${id}`}
                type="number"
                value={rule.monthsBetweenTriggers ?? ''}
                onChange={(e) => updateTriggerRule(index, 'monthsBetweenTriggers', parseInt(e.target.value) || 0)}
                min="1"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div>
              <label htmlFor={`rule-dayOfMonth-${index}-${id}`} className="block text-xs font-medium mb-1">Day of Month (1-31)</label>
              <input
                id={`rule-dayOfMonth-${index}-${id}`}
                type="number"
                value={rule.triggerAtDayOfMonth ?? ''}
                onChange={(e) => updateTriggerRule(index, 'triggerAtDayOfMonth', parseInt(e.target.value) || 1)}
                min="1"
                max="31"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div className="flex space-x-2">
              {commonHourMinuteFields}
            </div>
          </div>
        );
      case 'custom':
        return (
          <div>
            <label htmlFor={`rule-cron-${index}-${id}`} className="block text-xs font-medium mb-1">Cron Expression</label>
            <input
              id={`rule-cron-${index}-${id}`}
              type="text"
              value={rule.cronExpression ?? ''}
              onChange={(e) => updateTriggerRule(index, 'cronExpression', e.target.value)}
              placeholder="e.g., 0 0 * * *"
              className="w-full p-1 text-xs border rounded font-mono"
            />
            <p className="text-xs text-gray-500 mt-1">
              Use a tool like <a href="https://crontab.guru/" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">crontab guru</a> to generate expressions.
            </p>
          </div>
        );
      default:
        return <p className="text-xs text-gray-500">Select a trigger interval to configure.</p>;
    }
  };

  /**
   * Defines the content of the configuration panel for the Schedule Trigger node.
   */
  const configPanel = (
    <div className="space-y-3">
      <h4 className="text-sm font-semibold mb-2">Trigger Rules</h4>
      {triggerRules.map((rule, index) => (
        <div key={rule.id} className="border p-3 rounded-md bg-gray-50 relative">
          {triggerRules.length > 1 && (
            <button
              onClick={() => removeTriggerRule(index)}
              className="absolute top-1 right-1 p-1 text-xs text-red-500 hover:text-red-700"
              title="Remove Rule"
            >
              ×
            </button>
          )}
          <div className="mb-3">
            <label htmlFor={`rule-interval-${index}-${id}`} className="block text-xs font-medium mb-1">Trigger Interval</label>
            <select
              id={`rule-interval-${index}-${id}`}
              value={rule.triggerInterval}
              onChange={(e) => updateTriggerRule(index, 'triggerInterval', e.target.value as TriggerRule['triggerInterval'])}
              className="w-full p-1 text-xs border rounded"
            >
              <option value="seconds">Seconds</option>
              <option value="minutes">Minutes</option>
              <option value="hours">Hours</option>
              <option value="days">Days</option>
              <option value="weeks">Weeks</option>
              <option value="months">Months</option>
              <option value="custom">Custom (Cron)</option>
            </select>
          </div>
          {renderTriggerRuleFields(rule, index)}
        </div>
      ))}
      <button
        onClick={addTriggerRule}
        className="w-full p-1 border border-dashed text-xs rounded hover:bg-gray-100 mt-3"
      >
        + Add Trigger Rule
      </button>

      <button
        className="w-full p-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600 mt-3"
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
      color="blue" // Distinct color for schedule triggers
      nodeType="Schedule Trigger"
      hasTargetHandle={false} // It's a trigger
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}
