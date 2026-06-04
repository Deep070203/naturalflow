import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * RespondToWebhookNode component.
 * This node controls the response sent back to an incoming webhook,
 * working in conjunction with the Webhook node. It allows sending various
 * types of data as a response.
 */
export function RespondToWebhookNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for the type of response to send
  const [respondWith, setRespondWith] = useState(data.config?.respondWith || 'noData'); // 'allIncomingItems', 'binaryFile', 'firstIncomingItem', 'json', 'jwtToken', 'noData', 'redirect', 'text'

  // States for specific 'Respond With' options
  const [responseDataSource, setResponseDataSource] = useState(data.config?.responseDataSource || 'data'); // For 'binaryFile'
  const [responseBody, setResponseBody] = useState(data.config?.responseBody || '{\n  "status": "success"\n}'); // For 'json', 'text'
  const [redirectUrl, setRedirectUrl] = useState(data.config?.redirectUrl || ''); // For 'redirect'
  const [jwtToken, setJwtToken] = useState(data.config?.jwtToken || ''); // For 'jwtToken'

  // Node Options
  const [responseCode, setResponseCode] = useState(data.config?.responseCode || 200);
  const [responseHeaders, setResponseHeaders] = useState(data.config?.responseHeaders || [{ name: 'Content-Type', value: 'application/json' }]); // Array of { name, value }
  const [putResponseInField, setPutResponseInField] = useState(data.config?.putResponseInField || 'webhookResponse'); // For 'allIncomingItems', 'firstIncomingItem'

  /**
   * Adds a new response header row.
   */
  const addResponseHeader = () => {
    setResponseHeaders([...responseHeaders, { name: '', value: '' }]);
  };

  /**
   * Updates a specific response header's name or value.
   */
  const updateResponseHeader = (index: number, type: 'name' | 'value', e: React.ChangeEvent<HTMLInputElement>) => {
    const newHeaders = [...responseHeaders];
    newHeaders[index][type] = e.target.value;
    setResponseHeaders(newHeaders);
  };

  /**
   * Removes a response header row.
   */
  const removeResponseHeader = (index: number) => {
    const newHeaders = responseHeaders.filter((_, i) => i !== index);
    setResponseHeaders(newHeaders);
  };

  /**
   * Saves the current configuration of the Respond to Webhook node.
   */
  const saveConfig = () => {
    let config: NodeData['config'] = {
      respondWith,
      responseCode,
      responseHeaders,
    };

    switch (respondWith) {
      case 'binaryFile':
        config = { ...config, responseDataSource };
        break;
      case 'json':
      case 'text':
        config = { ...config, responseBody };
        break;
      case 'redirect':
        config = { ...config, redirectUrl };
        break;
      case 'jwtToken':
        config = { ...config, jwtToken };
        break;
      case 'allIncomingItems':
      case 'firstIncomingItem':
        config = { ...config, putResponseInField };
        break;
      case 'noData':
      default:
        // No additional parameters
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
   * Renders fields specific to the selected 'Respond With' option.
   */
  const renderRespondWithFields = () => {
    switch (respondWith) {
      case 'binaryFile':
        return (
          <div>
            <label htmlFor={`responseDataSource-${id}`} className="block text-xs font-medium mb-1">Response Data Source (Binary Field Name)</label>
            <input
              id={`responseDataSource-${id}`}
              type="text"
              value={responseDataSource}
              onChange={(e) => setResponseDataSource(e.target.value)}
              placeholder="e.g., 'fileData'"
              className="w-full p-1 text-xs border rounded"
            />
            <p className="text-xs text-gray-500 mt-1">Name of the input field containing the binary file to send.</p>
          </div>
        );
      case 'json':
        return (
          <div>
            <label htmlFor={`responseBody-${id}`} className="block text-xs font-medium mb-1">Response Body (JSON)</label>
            <textarea
              id={`responseBody-${id}`}
              value={responseBody}
              onChange={(e) => setResponseBody(e.target.value)}
              rows={6}
              placeholder="{\n  &quot;message&quot;: &quot;Success&quot;\n}"
              className="w-full p-1 text-xs border rounded font-mono resize-y"
            />
          </div>
        );
      case 'text':
        return (
          <div>
            <label htmlFor={`responseBody-${id}`} className="block text-xs font-medium mb-1">Response Body (Text)</label>
            <textarea
              id={`responseBody-${id}`}
              value={responseBody}
              onChange={(e) => setResponseBody(e.target.value)}
              rows={4}
              placeholder="Hello, webhook caller!"
              className="w-full p-1 text-xs border rounded resize-y"
            />
          </div>
        );
      case 'redirect':
        return (
          <div>
            <label htmlFor={`redirectUrl-${id}`} className="block text-xs font-medium mb-1">Redirect URL</label>
            <input
              id={`redirectUrl-${id}`}
              type="url"
              value={redirectUrl}
              onChange={(e) => setRedirectUrl(e.target.value)}
              placeholder="https://example.com/thank-you"
              className="w-full p-1 text-xs border rounded"
            />
          </div>
        );
      case 'jwtToken':
        return (
          <div>
            <label htmlFor={`jwtToken-${id}`} className="block text-xs font-medium mb-1">JWT Token</label>
            <textarea
              id={`jwtToken-${id}`}
              value={jwtToken}
              onChange={(e) => setJwtToken(e.target.value)}
              rows={4}
              placeholder="Enter the JWT token string"
              className="w-full p-1 text-xs border rounded font-mono resize-y"
            />
          </div>
        );
      case 'allIncomingItems':
      case 'firstIncomingItem':
        return (
          <div>
            <label htmlFor={`putResponseInField-${id}`} className="block text-xs font-medium mb-1">Put Response in Field</label>
            <input
              id={`putResponseInField-${id}`}
              type="text"
              value={putResponseInField}
              onChange={(e) => setPutResponseInField(e.target.value)}
              placeholder="e.g., 'webhookResponseData'"
              className="w-full p-1 text-xs border rounded"
            />
            <p className="text-xs text-gray-500 mt-1">Field name for the response data.</p>
          </div>
        );
      case 'noData':
      default:
        return <p className="text-xs text-gray-500">No response payload will be sent.</p>;
    }
  };

  /**
   * Defines the content of the configuration panel for the Respond to Webhook node.
   */
  const configPanel = (
    <div className="space-y-3">
      <div>
        <label htmlFor={`respondWith-${id}`} className="block text-xs font-medium mb-1">Respond With</label>
        <select
          id={`respondWith-${id}`}
          value={respondWith}
          onChange={(e) => setRespondWith(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="noData">No Data</option>
          <option value="allIncomingItems">All Incoming Items</option>
          <option value="binaryFile">Binary File</option>
          <option value="firstIncomingItem">First Incoming Item</option>
          <option value="json">JSON</option>
          <option value="jwtToken">JWT Token</option>
          <option value="redirect">Redirect</option>
          <option value="text">Text</option>
        </select>
      </div>

      {renderRespondWithFields()}

      <hr className="my-2 border-gray-200" />
      <h4 className="text-sm font-medium">Node Options</h4>

      <div>
        <label htmlFor={`responseCode-${id}`} className="block text-xs font-medium mb-1">Response Code</label>
        <input
          id={`responseCode-${id}`}
          type="number"
          value={responseCode}
          onChange={(e) => setResponseCode(parseInt(e.target.value) || 200)}
          min="100"
          max="599"
          className="w-full p-1 text-xs border rounded"
        />
      </div>

      <h5 className="text-xs font-medium mt-3">Response Headers</h5>
      <div className="space-y-2">
        {responseHeaders.map((header, index) => (
          <div key={index} className="flex items-center space-x-2">
            <input
              type="text"
              value={header.name}
              onChange={(e) => updateResponseHeader(index, 'name', e)}
              placeholder="Header Name"
              className="flex-1 p-1 text-xs border rounded"
            />
            <input
              type="text"
              value={header.value}
              onChange={(e) => updateResponseHeader(index, 'value', e)}
              placeholder="Header Value"
              className="flex-1 p-1 text-xs border rounded"
            />
            <button
              onClick={() => removeResponseHeader(index)}
              className="p-1 text-xs text-red-500 hover:text-red-700"
            >
              ×
            </button>
          </div>
        ))}
        <button
          onClick={addResponseHeader}
          className="w-full p-1 border border-dashed text-xs rounded hover:bg-gray-100"
        >
          + Add Header
        </button>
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
      color="green" // Distinct color for webhook responses
      nodeType="Respond to Webhook"
      hasTargetHandle={true}
      hasSourceHandle={false} // Typically the end of a webhook processing branch
      configPanel={configPanel}
    />
  );
}
