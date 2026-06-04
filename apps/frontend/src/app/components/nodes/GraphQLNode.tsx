import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * GraphQLNode component.
 * This node allows querying a GraphQL endpoint with various authentication and request methods.
 */
export function GraphQLNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for authentication type
  const [authentication, setAuthentication] = useState(data.config?.authentication || 'none');
  // State for credential (if authentication is not 'none')
  const [credential, setCredential] = useState(data.config?.credential || '');
  // State for HTTP request method
  const [httpRequestMethod, setHttpRequestMethod] = useState(data.config?.httpRequestMethod || 'POST');
  // State for request format (if method is POST)
  const [requestFormat, setRequestFormat] = useState(data.config?.requestFormat || 'graphqlRaw'); // 'graphqlRaw' or 'json'
  // State for the GraphQL endpoint URL
  const [endpoint, setEndpoint] = useState(data.config?.endpoint || '');
  // State for ignoring SSL issues
  const [ignoreSslIssues, setIgnoreSslIssues] = useState(data.config?.ignoreSslIssues ?? false);
  // State for the GraphQL query string
  const [query, setQuery] = useState(data.config?.query || 'query {\n  hello\n}');
  // State for response format
  const [responseFormat, setResponseFormat] = useState(data.config?.responseFormat || 'json'); // 'json' or 'string'
  // State for response data property name (if response format is 'string')
  const [responseDataPropertyName, setResponseDataPropertyName] = useState(data.config?.responseDataPropertyName || 'responseString');
  // State for custom headers (array of { name, value })
  const [headers, setHeaders] = useState(data.config?.headers || [{ name: '', value: '' }]);

  /**
   * Adds a new empty header row.
   */
  const addHeader = () => {
    setHeaders([...headers, { name: '', value: '' }]);
  };

  /**
   * Updates a specific header's name or value.
   */
  const updateHeader = (index: number, type: 'name' | 'value', e: React.ChangeEvent<HTMLInputElement>) => {
    const newHeaders = [...headers];
    newHeaders[index][type] = e.target.value;
    setHeaders(newHeaders);
  };

  /**
   * Removes a header row.
   */
  const removeHeader = (index: number) => {
    const newHeaders = headers.filter((_, i) => i !== index);
    setHeaders(newHeaders);
  };

  /**
   * Saves the current configuration of the GraphQL node.
   */
  const saveConfig = () => {
    let config: NodeData['config'] = {
      authentication,
      httpRequestMethod,
      endpoint,
      ignoreSslIssues,
      query,
      responseFormat,
      headers,
    };

    if (authentication !== 'none') {
      config = { ...config, credential };
    }
    if (httpRequestMethod === 'POST') {
      config = { ...config, requestFormat };
    }
    if (responseFormat === 'string') {
      config = { ...config, responseDataPropertyName };
    }

    data.config = config;
    setNodes(nodes =>
      nodes.map(node =>
        node.id === id ? { ...node, data: { ...node.data } } : node
      )
    );
  };

  /**
   * Defines the content of the configuration panel for the GraphQL node.
   */
  const configPanel = (
    <div className="space-y-3">
      <div>
        <label htmlFor={`authentication-${id}`} className="block text-xs font-medium mb-1">Authentication</label>
        <select
          id={`authentication-${id}`}
          value={authentication}
          onChange={(e) => setAuthentication(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="none">None</option>
          <option value="basicAuth">Basic Auth</option>
          <option value="oAuth2">OAuth2</option>
          <option value="apiKey">API Key</option>
          {/* Add more authentication types as supported */}
        </select>
      </div>

      {authentication !== 'none' && (
        <div>
          <label htmlFor={`credential-${id}`} className="block text-xs font-medium mb-1">Credential for GraphQL</label>
          <select
            id={`credential-${id}`}
            value={credential}
            onChange={(e) => setCredential(e.target.value)}
            className="w-full p-1 text-xs border rounded"
          >
            <option value="">-- Select Credential --</option>
            {/* Populate dynamically */}
            <option value="myGraphQLAuth">My GraphQL Auth</option>
          </select>
        </div>
      )}

      <div>
        <label htmlFor={`endpoint-${id}`} className="block text-xs font-medium mb-1">Endpoint</label>
        <input
          id={`endpoint-${id}`}
          type="url"
          value={endpoint}
          onChange={(e) => setEndpoint(e.target.value)}
          placeholder="https://your-graphql-api.com/graphql"
          className="w-full p-1 text-xs border rounded"
        />
      </div>

      <div className="flex items-center">
        <input
          id={`ignoreSslIssues-${id}`}
          type="checkbox"
          checked={ignoreSslIssues}
          onChange={(e) => setIgnoreSslIssues(e.target.checked)}
          className="mr-2"
        />
        <label htmlFor={`ignoreSslIssues-${id}`} className="text-xs font-medium">Ignore SSL Issues</label>
      </div>

      <div>
        <label htmlFor={`httpRequestMethod-${id}`} className="block text-xs font-medium mb-1">HTTP Request Method</label>
        <select
          id={`httpRequestMethod-${id}`}
          value={httpRequestMethod}
          onChange={(e) => setHttpRequestMethod(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="GET">GET</option>
          <option value="POST">POST</option>
        </select>
      </div>

      {httpRequestMethod === 'POST' && (
        <div>
          <label htmlFor={`requestFormat-${id}`} className="block text-xs font-medium mb-1">Request Format</label>
          <select
            id={`requestFormat-${id}`}
            value={requestFormat}
            onChange={(e) => setRequestFormat(e.target.value)}
            className="w-full p-1 text-xs border rounded"
          >
            <option value="graphqlRaw">GraphQL (Raw)</option>
            <option value="json">JSON</option>
          </select>
        </div>
      )}

      <div>
        <label htmlFor={`query-${id}`} className="block text-xs font-medium mb-1">Query</label>
        <textarea
          id={`query-${id}`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter your GraphQL query here..."
          rows={8}
          className="w-full p-1 text-xs border rounded font-mono resize-y"
        />
      </div>

      <div>
        <label htmlFor={`responseFormat-${id}`} className="block text-xs font-medium mb-1">Response Format</label>
        <select
          id={`responseFormat-${id}`}
          value={responseFormat}
          onChange={(e) => setResponseFormat(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="json">JSON</option>
          <option value="string">String</option>
        </select>
      </div>

      {responseFormat === 'string' && (
        <div>
          <label htmlFor={`responseDataPropertyName-${id}`} className="block text-xs font-medium mb-1">Response Data Property Name</label>
          <input
            id={`responseDataPropertyName-${id}`}
            type="text"
            value={responseDataPropertyName}
            onChange={(e) => setResponseDataPropertyName(e.target.value)}
            placeholder="e.g., 'graphqlResponse'"
            className="w-full p-1 text-xs border rounded"
          />
        </div>
      )}

      <h5 className="text-xs font-medium mt-3">Headers</h5>
      <div className="space-y-2">
        {headers.map((header, index) => (
          <div key={index} className="flex items-center space-x-2">
            <input
              type="text"
              value={header.name}
              onChange={(e) => updateHeader(index, 'name', e)}
              placeholder="Name"
              className="flex-1 p-1 text-xs border rounded"
            />
            <input
              type="text"
              value={header.value}
              onChange={(e) => updateHeader(index, 'value', e)}
              placeholder="Value"
              className="flex-1 p-1 text-xs border rounded"
            />
            <button
              onClick={() => removeHeader(index)}
              className="p-1 text-xs text-red-500 hover:text-red-700"
            >
              ×
            </button>
          </div>
        ))}
        <button
          onClick={addHeader}
          className="w-full p-1 border border-dashed text-xs rounded hover:bg-gray-100"
        >
          + Add Header
        </button>
      </div>

      <button
        className="w-full p-1 bg-indigo-500 text-white text-xs rounded hover:bg-indigo-600"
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
      color="indigo" // Distinct color for API interactions
      nodeType="GraphQL"
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}
