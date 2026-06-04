import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';
import { WebhookIcon } from 'lucide-react';

/**
 * WebhookNode component.
 * This node acts as a trigger, creating webhooks to receive data from external
 * apps and services. It can start a workflow and also return a response.
 */
export function WebhookNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();

  // Webhook URLs (display only)
  const [testUrl, setTestUrl] = useState(data.config?.testUrl || 'https://your-app.naturalflow.cloud/webhook/test-webhook-id');
  const [productionUrl, setProductionUrl] = useState(data.config?.productionUrl || 'https://your-app.naturalflow.cloud/webhook/production-webhook-id');
  const [currentUrlDisplay, setCurrentUrlDisplay] = useState('test'); // 'test' or 'production'

  // Core Parameters
  const [httpMethod, setHttpMethod] = useState(data.config?.httpMethod || 'POST');
  const [path, setPath] = useState(data.config?.path || ''); // Custom slug/path

  // Authentication
  const [authenticationType, setAuthenticationType] = useState(data.config?.authenticationType || 'none'); // 'none', 'basicAuth', 'headerAuth', 'jwtAuth'
  // Basic Auth
  const [username, setUsername] = useState(data.config?.username || '');
  const [password, setPassword] = useState(data.config?.password || '');
  // Header Auth
  const [headerName, setHeaderName] = useState(data.config?.headerName || '');
  const [headerValue, setHeaderValue] = useState(data.config?.headerValue || '');
  // JWT Auth
  const [jwtSecret, setJwtSecret] = useState(data.config?.jwtSecret || '');
  const [jwtHeaderName, setJwtHeaderName] = useState(data.config?.jwtHeaderName || 'Authorization');
  const [jwtAlgorithm, setJwtAlgorithm] = useState(data.config?.jwtAlgorithm || 'HS256');

  // Respond behavior
  const [respond, setRespond] = useState(data.config?.respond || 'immediately'); // 'immediately', 'whenLastNodeFinishes', 'usingRespondToWebhookNode'

  // Response details (if respond is 'whenLastNodeFinishes')
  const [responseCode, setResponseCode] = useState(data.config?.responseCode || 200);
  const [responseData, setResponseData] = useState(data.config?.responseData || 'firstEntryJson'); // 'allEntries', 'firstEntryJson', 'firstEntryBinary', 'noResponseBody'

  // Node Options
  const [allowedOrigins, setAllowedOrigins] = useState(data.config?.allowedOrigins || '*'); // Comma-separated
  const [binaryProperty, setBinaryProperty] = useState(data.config?.binaryProperty || 'data');
  const [ignoreBots, setIgnoreBots] = useState(data.config?.ignoreBots ?? false);
  const [ipWhitelist, setIpWhitelist] = useState(data.config?.ipWhitelist || ''); // Comma-separated
  const [noResponseBody, setNoResponseBody] = useState(data.config?.noResponseBody ?? false); // Overrides Response Data
  const [rawBody, setRawBody] = useState(data.config?.rawBody ?? false);
  const [responseContentType, setResponseContentType] = useState(data.config?.responseContentType || 'application/json');
  const [responseHeaders, setResponseHeaders] = useState(data.config?.responseHeaders || [{ name: '', value: '' }]); // Array of { name, value }
  const [propertyName, setPropertyName] = useState(data.config?.propertyName || ''); // For returning specific JSON key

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
   * Saves the current configuration of the Webhook node.
   */
  const saveConfig = () => {
    let config: NodeData['config'] = {
      httpMethod,
      path,
      authenticationType,
      respond,
      allowedOrigins,
      binaryProperty,
      ignoreBots,
      ipWhitelist,
      noResponseBody,
      rawBody,
      responseContentType,
      responseHeaders,
      propertyName,
      // Store URLs for display purposes
      testUrl,
      productionUrl,
    };

    // Authentication specific
    if (authenticationType === 'basicAuth') {
      config = { ...config, username, password };
    } else if (authenticationType === 'headerAuth') {
      config = { ...config, headerName, headerValue };
    } else if (authenticationType === 'jwtAuth') {
      config = { ...config, jwtSecret, jwtHeaderName, jwtAlgorithm };
    }

    // Respond specific
    if (respond === 'whenLastNodeFinishes') {
      config = { ...config, responseCode, responseData };
    }

    data.config = config;
    setNodes(nodes =>
      nodes.map(node =>
        node.id === id ? { ...node, data: { ...node.data } } : node
      )
    );
  };

  /**
   * Defines the content of the configuration panel for the Webhook node.
   */
  const configPanel = (
    <div className="space-y-4">
      {/* Webhook URLs Display */}
      <div className="border p-3 rounded-md bg-blue-50">
        <h4 className="text-sm font-semibold mb-2">Webhook URLs</h4>
        <div className="flex items-center mb-2">
          <button
            onClick={() => setCurrentUrlDisplay('test')}
            className={`px-3 py-1 text-xs rounded-l-md ${currentUrlDisplay === 'test' ? 'bg-blue-600 text-white' : 'bg-blue-200 text-blue-800'}`}
          >
            Test URL
          </button>
          <button
            onClick={() => setCurrentUrlDisplay('production')}
            className={`px-3 py-1 text-xs rounded-r-md ${currentUrlDisplay === 'production' ? 'bg-blue-600 text-white' : 'bg-blue-200 text-blue-800'}`}
          >
            Production URL
          </button>
        </div>
        <div className="bg-white p-2 rounded border border-blue-300 text-xs text-gray-700 break-all">
          {currentUrlDisplay === 'test' ? testUrl : productionUrl}
        </div>
        <p className="text-xs text-blue-700 mt-1">
          {currentUrlDisplay === 'test' ? 'Use for testing. Data visible in editor.' : 'Use for live webhooks. Workflow must be active.'}
        </p>
      </div>

      {/* HTTP Method & Path */}
      <div className="border p-3 rounded-md">
        <h4 className="text-sm font-semibold mb-2">Request Details</h4>
        <div>
          <label htmlFor={`httpMethod-${id}`} className="block text-xs font-medium mb-1">HTTP Method</label>
          <select
            id={`httpMethod-${id}`}
            value={httpMethod}
            onChange={(e) => setHttpMethod(e.target.value)}
            className="w-full p-1 text-xs border rounded"
          >
            <option value="POST">POST</option>
            <option value="GET">GET</option>
            <option value="PUT">PUT</option>
            <option value="PATCH">PATCH</option>
            <option value="DELETE">DELETE</option>
            <option value="HEAD">HEAD</option>
            <option value="OPTIONS">OPTIONS</option>
          </select>
        </div>
        <div className="mt-3">
          <label htmlFor={`path-${id}`} className="block text-xs font-medium mb-1">Path (Custom Slug)</label>
          <input
            id={`path-${id}`}
            type="text"
            value={path}
            onChange={(e) => setPath(e.target.value)}
            placeholder="e.g., /my-api-endpoint/:id"
            className="w-full p-1 text-xs border rounded"
          />
          <p className="text-xs text-gray-500 mt-1">Custom path for your webhook. Can include route parameters.</p>
        </div>
      </div>

      {/* Authentication */}
      <div className="border p-3 rounded-md">
        <h4 className="text-sm font-semibold mb-2">Authentication</h4>
        <div>
          <label htmlFor={`authenticationType-${id}`} className="block text-xs font-medium mb-1">Authentication Method</label>
          <select
            id={`authenticationType-${id}`}
            value={authenticationType}
            onChange={(e) => setAuthenticationType(e.target.value)}
            className="w-full p-1 text-xs border rounded"
          >
            <option value="none">None</option>
            <option value="basicAuth">Basic auth</option>
            <option value="headerAuth">Header auth</option>
            <option value="jwtAuth">JWT auth</option>
          </select>
        </div>
        {authenticationType === 'basicAuth' && (
          <div className="mt-3 space-y-2">
            <div>
              <label htmlFor={`username-${id}`} className="block text-xs font-medium mb-1">Username</label>
              <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full p-1 text-xs border rounded" placeholder="Enter username" />
            </div>
            <div>
              <label htmlFor={`password-${id}`} className="block text-xs font-medium mb-1">Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full p-1 text-xs border rounded" placeholder="Enter password" />
            </div>
          </div>
        )}
        {authenticationType === 'headerAuth' && (
          <div className="mt-3 space-y-2">
            <div>
              <label htmlFor={`headerName-${id}`} className="block text-xs font-medium mb-1">Header Name</label>
              <input type="text" value={headerName} onChange={(e) => setHeaderName(e.target.value)} placeholder="e.g., X-API-Key" className="w-full p-1 text-xs border rounded" />
            </div>
            <div>
              <label htmlFor={`headerValue-${id}`} className="block text-xs font-medium mb-1">Header Value</label>
              <input type="text" value={headerValue} onChange={(e) => setHeaderValue(e.target.value)} placeholder="e.g., your-secret-key" className="w-full p-1 text-xs border rounded" />
            </div>
          </div>
        )}
        {authenticationType === 'jwtAuth' && (
          <div className="mt-3 space-y-2">
            <div>
              <label htmlFor={`jwtSecret-${id}`} className="block text-xs font-medium mb-1">JWT Secret</label>
              <input type="text" value={jwtSecret} onChange={(e) => setJwtSecret(e.target.value)} placeholder="Enter your JWT secret" className="w-full p-1 text-xs border rounded" />
            </div>
            <div>
              <label htmlFor={`jwtHeaderName-${id}`} className="block text-xs font-medium mb-1">Header Name</label>
              <input type="text" value={jwtHeaderName} onChange={(e) => setJwtHeaderName(e.target.value)} placeholder="e.g., Authorization" className="w-full p-1 text-xs border rounded" />
            </div>
            <div>
              <label htmlFor={`jwtAlgorithm-${id}`} className="block text-xs font-medium mb-1">Algorithm</label>
              <input type="text" value={jwtAlgorithm} onChange={(e) => setJwtAlgorithm(e.target.value)} placeholder="e.g., HS256" className="w-full p-1 text-xs border rounded" />
            </div>
          </div>
        )}
      </div>

      {/* Respond */}
      <div className="border p-3 rounded-md">
        <h4 className="text-sm font-semibold mb-2">Respond</h4>
        <div>
          <label htmlFor={`respond-${id}`} className="block text-xs font-medium mb-1">Respond</label>
          <select
            id={`respond-${id}`}
            value={respond}
            onChange={(e) => setRespond(e.target.value)}
            className="w-full p-1 text-xs border rounded"
          >
            <option value="immediately">Immediately</option>
            <option value="whenLastNodeFinishes">When Last Node Finishes</option>
            <option value="usingRespondToWebhookNode">Using 'Respond to Webhook' Node</option>
          </select>
        </div>
        {respond === 'whenLastNodeFinishes' && (
          <div className="mt-3 space-y-2">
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
            <div>
              <label htmlFor={`responseData-${id}`} className="block text-xs font-medium mb-1">Response Data</label>
              <select
                id={`responseData-${id}`}
                value={responseData}
                onChange={(e) => setResponseData(e.target.value)}
                className="w-full p-1 text-xs border rounded"
              >
                <option value="firstEntryJson">First Entry JSON</option>
                <option value="allEntries">All Entries</option>
                <option value="firstEntryBinary">First Entry Binary</option>
                <option value="noResponseBody">No Response Body</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Node Options */}
      <div className="border p-3 rounded-md">
        <h4 className="text-sm font-semibold mb-2">Node Options</h4>
        <div className="mt-3">
          <label htmlFor={`allowedOrigins-${id}`} className="block text-xs font-medium mb-1">Allowed Origins (CORS)</label>
          <input
            id={`allowedOrigins-${id}`}
            type="text"
            value={allowedOrigins}
            onChange={(e) => setAllowedOrigins(e.target.value)}
            placeholder="e.g., *, https://my-app.com"
            className="w-full p-1 text-xs border rounded"
          />
          <p className="text-xs text-gray-500 mt-1">Comma-separated URLs for CORS. Use * for all.</p>
        </div>
        <div className="flex items-center mt-3">
          <input
            id={`binaryProperty-${id}`}
            type="checkbox"
            checked={binaryProperty === 'data'} // Assuming 'data' is the default and only binary property name
            onChange={(e) => setBinaryProperty(e.target.checked ? 'data' : '')} // Simple toggle for now
            className="mr-2"
          />
          <label htmlFor={`binaryProperty-${id}`} className="text-xs font-medium">Receive Binary Data (e.g., file uploads)</label>
        </div>
        <div className="flex items-center mt-3">
          <input
            id={`ignoreBots-${id}`}
            type="checkbox"
            checked={ignoreBots}
            onChange={(e) => setIgnoreBots(e.target.checked)}
            className="mr-2"
          />
          <label htmlFor={`ignoreBots-${id}`} className="text-xs font-medium">Ignore Bots</label>
        </div>
        <div className="mt-3">
          <label htmlFor={`ipWhitelist-${id}`} className="block text-xs font-medium mb-1">IP(s) Whitelist (comma-separated)</label>
          <input
            id={`ipWhitelist-${id}`}
            type="text"
            value={ipWhitelist}
            onChange={(e) => setIpWhitelist(e.target.value)}
            placeholder="e.g., 192.168.1.1, 10.0.0.0/24"
            className="w-full p-1 text-xs border rounded"
          />
          <p className="text-xs text-gray-500 mt-1">Only allow access from these IP addresses.</p>
        </div>
        <div className="flex items-center mt-3">
          <input
            id={`noResponseBody-${id}`}
            type="checkbox"
            checked={noResponseBody}
            onChange={(e) => setNoResponseBody(e.target.checked)}
            className="mr-2"
          />
          <label htmlFor={`noResponseBody-${id}`} className="text-xs font-medium">No Response Body (Overrides other response data settings)</label>
        </div>
        <div className="flex items-center mt-3">
          <input
            id={`rawBody-${id}`}
            type="checkbox"
            checked={rawBody}
            onChange={(e) => setRawBody(e.target.checked)}
            className="mr-2"
          />
          <label htmlFor={`rawBody-${id}`} className="text-xs font-medium">Receive Raw Body (e.g., JSON, XML)</label>
        </div>
        <div className="mt-3">
          <label htmlFor={`responseContentType-${id}`} className="block text-xs font-medium mb-1">Response Content-Type</label>
          <input
            id={`responseContentType-${id}`}
            type="text"
            value={responseContentType}
            onChange={(e) => setResponseContentType(e.target.value)}
            placeholder="e.g., application/json, text/plain"
            className="w-full p-1 text-xs border rounded"
          />
        </div>
        <h5 className="text-xs font-medium mt-3 mb-2">Response Headers</h5>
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
        <div className="mt-3">
          <label htmlFor={`propertyName-${id}`} className="block text-xs font-medium mb-1">Property Name (for specific JSON key)</label>
          <input
            id={`propertyName-${id}`}
            type="text"
            value={propertyName}
            onChange={(e) => setPropertyName(e.target.value)}
            placeholder="e.g., 'data.result'"
            className="w-full p-1 text-xs border rounded"
          />
          <p className="text-xs text-gray-500 mt-1">Return only a specific JSON key's value from the response.</p>
        </div>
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
      color="green" // Distinct color for webhooks
      nodeType="Webhook"
      icon={<WebhookIcon />}
      hasTargetHandle={false} // It's a trigger
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}
