import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * HttpRequestNode component.
 * This node allows making HTTP requests to any REST API.
 * It supports various methods, authentication types, and body formats,
 * with extensive options for query parameters, headers, and response handling.
 */
export function HttpRequestNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();

  // Core Request Parameters
  const [method, setMethod] = useState(data.config?.method || 'GET');
  const [url, setUrl] = useState(data.config?.url || '');

  // Authentication
  const [authenticationType, setAuthenticationType] = useState(data.config?.authenticationType || 'none'); // 'none', 'predefined', 'generic'
  const [predefinedCredentialType, setPredefinedCredentialType] = useState(data.config?.predefinedCredentialType || ''); // e.g., 'googleSheetsApi'
  const [genericAuthMethod, setGenericAuthMethod] = useState(data.config?.genericAuthMethod || 'basicAuth'); // 'basicAuth', 'customAuth', etc.
  const [credential, setCredential] = useState(data.config?.credential || ''); // Generic credential ID

  // Query Parameters
  const [sendQueryParameters, setSendQueryParameters] = useState(data.config?.sendQueryParameters ?? false);
  const [queryParamMode, setQueryParamMode] = useState(data.config?.queryParamMode || 'usingFields'); // 'usingFields', 'usingJson'
  const [queryParamsFields, setQueryParamsFields] = useState(data.config?.queryParamsFields || [{ name: '', value: '' }]);
  const [queryParamsJson, setQueryParamsJson] = useState(data.config?.queryParamsJson || '{\n  "param1": "value1"\n}');
  const [arrayFormatInQueryParams, setArrayFormatInQueryParams] = useState(data.config?.arrayFormatInQueryParams || 'noBrackets');

  // Headers
  const [sendHeaders, setSendHeaders] = useState(data.config?.sendHeaders ?? false);
  const [headerMode, setHeaderMode] = useState(data.config?.headerMode || 'usingFields'); // 'usingFields', 'usingJson'
  const [headersFields, setHeadersFields] = useState(data.config?.headersFields || [{ name: '', value: '' }]);
  const [headersJson, setHeadersJson] = useState(data.config?.headersJson || '{\n  "Content-Type": "application/json"\n}');
  const [lowercaseHeaders, setLowercaseHeaders] = useState(data.config?.lowercaseHeaders ?? true);

  // Body
  const [sendBody, setSendBody] = useState(data.config?.sendBody ?? false);
  const [bodyContentType, setBodyContentType] = useState(data.config?.bodyContentType || 'json'); // 'formUrlencoded', 'formData', 'json', 'n8nBinaryFile', 'raw'

  // Body - Form URLencoded
  const [formUrlencodedMode, setFormUrlencodedMode] = useState(data.config?.formUrlencodedMode || 'usingFields'); // 'usingFields', 'usingSingleField'
  const [formUrlencodedFields, setFormUrlencodedFields] = useState(data.config?.formUrlencodedFields || [{ name: '', value: '' }]);
  const [formUrlencodedSingleField, setFormUrlencodedSingleField] = useState(data.config?.formUrlencodedSingleField || 'field1=value1&field2=value2');

  // Body - Form-Data
  const [formDataParams, setFormDataParams] = useState(data.config?.formDataParams || [{ type: 'formData', name: '', value: '', inputDataFieldName: '' }]);

  // Body - JSON
  const [jsonBodyMode, setJsonBodyMode] = useState(data.config?.jsonBodyMode || 'usingFields'); // 'usingFields', 'usingJson'
  const [jsonBodyFields, setJsonBodyFields] = useState(data.config?.jsonBodyFields || [{ name: '', value: '' }]);
  const [jsonBodyJson, setJsonBodyJson] = useState(data.config?.jsonBodyJson || '{\n  "key": "value"\n}');

  // Body - n8n Binary File
  const [n8nBinaryFileInputField, setN8nBinaryFileInputField] = useState(data.config?.n8nBinaryFileInputField || 'data');

  // Body - Raw
  const [rawContentType, setRawContentType] = useState(data.config?.rawContentType || 'text/plain');
  const [rawBody, setRawBody] = useState(data.config?.rawBody || '');

  // Node Options
  const [ignoreSslIssues, setIgnoreSslIssues] = useState(data.config?.ignoreSslIssues ?? false);
  const [redirects, setRedirects] = useState(data.config?.redirects ?? true);
  const [maxRedirects, setMaxRedirects] = useState(data.config?.maxRedirects || 20);

  // Response Options
  const [includeResponseHeadersAndStatus, setIncludeResponseHeadersAndStatus] = useState(data.config?.includeResponseHeadersAndStatus ?? false);
  const [neverError, setNeverError] = useState(data.config?.neverError ?? false);
  const [responseFormat, setResponseFormat] = useState(data.config?.responseFormat || 'autodetect'); // 'autodetect', 'file', 'json', 'text'
  const [putOutputInField, setPutOutputInField] = useState(data.config?.putOutputInField || 'response'); // For 'file' or 'text' response formats

  // Pagination Options
  const [paginationMode, setPaginationMode] = useState(data.config?.paginationMode || 'off'); // 'off', 'updateParameter', 'responseContainsNextUrl'
  const [paginationParameterName, setPaginationParameterName] = useState(data.config?.paginationParameterName || 'page'); // For 'updateParameter'
  const [paginationParameterValue, setPaginationParameterValue] = useState(data.config?.paginationParameterValue || '{{ $pageCount }}'); // For 'updateParameter'
  const [nextUrlExpression, setNextUrlExpression] = useState(data.config?.nextUrlExpression || '{{ $response.headers.nextLink }}'); // For 'responseContainsNextUrl'

  // Other Options
  const [proxy, setProxy] = useState(data.config?.proxy || '');
  const [timeout, setTimeout] = useState(data.config?.timeout || 10000); // milliseconds

  // --- Helper functions for dynamic fields ---

  const addKeyValuePair = (setter: React.Dispatch<React.SetStateAction<{ name: string; value: string; }[]>>, currentFields: { name: string; value: string; }[]) => {
    setter([...currentFields, { name: '', value: '' }]);
  };

  const updateKeyValuePair = (setter: React.Dispatch<React.SetStateAction<{ name: string; value: string; }[]>>, currentFields: { name: string; value: string; }[], index: number, type: 'name' | 'value', e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const newFields = [...currentFields];
    newFields[index][type] = e.target.value;
    setter(newFields);
  };

  const removeKeyValuePair = (setter: React.Dispatch<React.SetStateAction<{ name: string; value: string; }[]>>, currentFields: { name: string; value: string; }[], index: number) => {
    const newFields = currentFields.filter((_, i) => i !== index);
    setter(newFields);
  };

  const addFormDataParam = () => {
    setFormDataParams([...formDataParams, { type: 'formData', name: '', value: '', inputDataFieldName: '' }]);
  };

  const updateFormDataParam = (index: number, field: string, value: string | boolean) => {
    const newParams = [...formDataParams];
    if (field === 'type') {
      newParams[index].type = value as 'formData' | 'n8nBinaryFile';
      // Reset other fields if type changes
      if (value === 'formData') {
        newParams[index].inputDataFieldName = '';
      } else { // n8nBinaryFile
        newParams[index].value = '';
      }
    } else if (field === 'name') {
      newParams[index].name = value as string;
    } else if (field === 'value') {
      newParams[index].value = value as string;
    } else if (field === 'inputDataFieldName') {
      newParams[index].inputDataFieldName = value as string;
    }
    setFormDataParams(newParams);
  };

  const removeFormDataParam = (index: number) => {
    const newParams = formDataParams.filter((_, i) => i !== index);
    setFormDataParams(newParams);
  };

  /**
   * Saves the current configuration of the HTTP Request node.
   */
  const saveConfig = () => {
    let config: NodeData['config'] = {
      method,
      url,
      authenticationType,
      sendQueryParameters,
      sendHeaders,
      sendBody,
      ignoreSslIssues,
      redirects,
      maxRedirects,
      includeResponseHeadersAndStatus,
      neverError,
      responseFormat,
      paginationMode,
      proxy,
      timeout,
    };

    // Authentication specific
    if (authenticationType === 'predefined') {
      config = { ...config, predefinedCredentialType };
    } else if (authenticationType === 'generic') {
      config = { ...config, genericAuthMethod, credential };
    }

    // Query Parameters specific
    if (sendQueryParameters) {
      config = { ...config, queryParamMode, arrayFormatInQueryParams };
      if (queryParamMode === 'usingFields') {
        config = { ...config, queryParamsFields };
      } else {
        config = { ...config, queryParamsJson };
      }
    }

    // Headers specific
    if (sendHeaders) {
      config = { ...config, headerMode, lowercaseHeaders };
      if (headerMode === 'usingFields') {
        config = { ...config, headersFields };
      } else {
        config = { ...config, headersJson };
      }
    }

    // Body specific
    if (sendBody) {
      config = { ...config, bodyContentType };
      switch (bodyContentType) {
        case 'formUrlencoded':
          config = { ...config, formUrlencodedMode };
          if (formUrlencodedMode === 'usingFields') {
            config = { ...config, formUrlencodedFields };
          } else {
            config = { ...config, formUrlencodedSingleField };
          }
          break;
        case 'formData':
          config = { ...config, formDataParams };
          break;
        case 'json':
          config = { ...config, jsonBodyMode };
          if (jsonBodyMode === 'usingFields') {
            config = { ...config, jsonBodyFields };
          } else {
            config = { ...config, jsonBodyJson };
          }
          break;
        case 'n8nBinaryFile':
          config = { ...config, n8nBinaryFileInputField };
          break;
        case 'raw':
          config = { ...config, rawContentType, rawBody };
          break;
      }
    }

    // Response Format specific
    if (responseFormat === 'file' || responseFormat === 'text') {
      config = { ...config, putOutputInField };
    }

    // Pagination specific
    if (paginationMode === 'updateParameter') {
      config = { ...config, paginationParameterName, paginationParameterValue };
    } else if (paginationMode === 'responseContainsNextUrl') {
      config = { ...config, nextUrlExpression };
    }

    data.config = config;
    setNodes(nodes =>
      nodes.map(node =>
        node.id === id ? { ...node, data: { ...node.data } } : node
      )
    );
  };

  /**
   * Renders the configuration panel for the HTTP Request node.
   */
  const configPanel = (
    <div className="space-y-4">
      {/* Method & URL */}
      <div className="border p-3 rounded-md">
        <h4 className="text-sm font-semibold mb-2">Request Details</h4>
        <div>
          <label htmlFor={`method-${id}`} className="block text-xs font-medium mb-1">Method</label>
          <select
            id={`method-${id}`}
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            className="w-full p-1 text-xs border rounded"
          >
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="PATCH">PATCH</option>
            <option value="DELETE">DELETE</option>
            <option value="HEAD">HEAD</option>
            <option value="OPTIONS">OPTIONS</option>
          </select>
        </div>
        <div className="mt-3">
          <label htmlFor={`url-${id}`} className="block text-xs font-medium mb-1">URL</label>
          <input
            id={`url-${id}`}
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://api.example.com/data"
            className="w-full p-1 text-xs border rounded"
          />
        </div>
      </div>

      {/* Authentication */}
      <div className="border p-3 rounded-md">
        <h4 className="text-sm font-semibold mb-2">Authentication</h4>
        <div>
          <label htmlFor={`authenticationType-${id}`} className="block text-xs font-medium mb-1">Authentication Type</label>
          <select
            id={`authenticationType-${id}`}
            value={authenticationType}
            onChange={(e) => setAuthenticationType(e.target.value)}
            className="w-full p-1 text-xs border rounded"
          >
            <option value="none">None</option>
            <option value="predefined">Predefined Credential Type</option>
            <option value="generic">Generic Credentials</option>
          </select>
        </div>
        {authenticationType === 'predefined' && (
          <div className="mt-3">
            <label htmlFor={`predefinedCredentialType-${id}`} className="block text-xs font-medium mb-1">Predefined Credential</label>
            <select
              id={`predefinedCredentialType-${id}`}
              value={predefinedCredentialType}
              onChange={(e) => setPredefinedCredentialType(e.target.value)}
              className="w-full p-1 text-xs border rounded"
            >
              <option value="">-- Select Predefined Type --</option>
              <option value="googleSheetsApi">Google Sheets API</option>
              {/* Add more predefined types as needed */}
            </select>
          </div>
        )}
        {authenticationType === 'generic' && (
          <div className="mt-3 space-y-3">
            <div>
              <label htmlFor={`genericAuthMethod-${id}`} className="block text-xs font-medium mb-1">Method</label>
              <select
                id={`genericAuthMethod-${id}`}
                value={genericAuthMethod}
                onChange={(e) => setGenericAuthMethod(e.target.value)}
                className="w-full p-1 text-xs border rounded"
              >
                <option value="basicAuth">Basic auth</option>
                <option value="customAuth">Custom auth</option>
                <option value="digestAuth">Digest auth</option>
                <option value="headerAuth">Header auth</option>
                <option value="oAuth1">OAuth1 API</option>
                <option value="oAuth2">OAuth2 API</option>
                <option value="queryAuth">Query auth</option>
              </select>
            </div>
            <div>
              <label htmlFor={`credential-${id}`} className="block text-xs font-medium mb-1">Credential</label>
              <select
                id={`credential-${id}`}
                value={credential}
                onChange={(e) => setCredential(e.target.value)}
                className="w-full p-1 text-xs border rounded"
              >
                <option value="">-- Select Credential --</option>
                {/* Populate dynamically */}
                <option value="myGenericAuth">My Generic Auth</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Query Parameters */}
      <div className="border p-3 rounded-md">
        <div className="flex items-center mb-2">
          <input
            id={`sendQueryParameters-${id}`}
            type="checkbox"
            checked={sendQueryParameters}
            onChange={(e) => setSendQueryParameters(e.target.checked)}
            className="mr-2"
          />
          <label htmlFor={`sendQueryParameters-${id}`} className="text-sm font-semibold">Send Query Parameters</label>
        </div>
        {sendQueryParameters && (
          <div className="space-y-3">
            <div>
              <label htmlFor={`queryParamMode-${id}`} className="block text-xs font-medium mb-1">Specify Query Parameters</label>
              <select
                id={`queryParamMode-${id}`}
                value={queryParamMode}
                onChange={(e) => setQueryParamMode(e.target.value)}
                className="w-full p-1 text-xs border rounded"
              >
                <option value="usingFields">Using Fields Below</option>
                <option value="usingJson">Using JSON</option>
              </select>
            </div>
            {queryParamMode === 'usingFields' ? (
              <div className="space-y-2">
                {queryParamsFields.map((param, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={param.name}
                      onChange={(e) => updateKeyValuePair(setQueryParamsFields, queryParamsFields, index, 'name', e)}
                      placeholder="Name"
                      className="flex-1 p-1 text-xs border rounded"
                    />
                    <input
                      type="text"
                      value={param.value}
                      onChange={(e) => updateKeyValuePair(setQueryParamsFields, queryParamsFields, index, 'value', e)}
                      placeholder="Value"
                      className="flex-1 p-1 text-xs border rounded"
                    />
                    <button
                      onClick={() => removeKeyValuePair(setQueryParamsFields, queryParamsFields, index)}
                      className="p-1 text-xs text-red-500 hover:text-red-700"
                    >
                      ×
                    </button>
                  </div>
                ))}
                <button
                  onClick={() => addKeyValuePair(setQueryParamsFields, queryParamsFields)}
                  className="w-full p-1 border border-dashed text-xs rounded hover:bg-gray-100"
                >
                  + Add Parameter
                </button>
              </div>
            ) : (
              <div>
                <label htmlFor={`queryParamsJson-${id}`} className="block text-xs font-medium mb-1">JSON Query Parameters</label>
                <textarea
                  id={`queryParamsJson-${id}`}
                  value={queryParamsJson}
                  onChange={(e) => setQueryParamsJson(e.target.value)}
                  rows={4}
                  className="w-full p-1 text-xs border rounded font-mono resize-y"
                />
              </div>
            )}
            <div className="mt-3">
              <label htmlFor={`arrayFormatInQueryParams-${id}`} className="block text-xs font-medium mb-1">Array Format in Query Parameters</label>
              <select
                id={`arrayFormatInQueryParams-${id}`}
                value={arrayFormatInQueryParams}
                onChange={(e) => setArrayFormatInQueryParams(e.target.value)}
                className="w-full p-1 text-xs border rounded"
              >
                <option value="noBrackets">No Brackets (foo=bar&foo=qux)</option>
                <option value="bracketsOnly">Brackets Only (foo[]=bar&foo[]=qux)</option>
                <option value="bracketsWithIndices">Brackets with Indices (foo[0]=bar&foo[1]=qux)</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Headers */}
      <div className="border p-3 rounded-md">
        <div className="flex items-center mb-2">
          <input
            id={`sendHeaders-${id}`}
            type="checkbox"
            checked={sendHeaders}
            onChange={(e) => setSendHeaders(e.target.checked)}
            className="mr-2"
          />
          <label htmlFor={`sendHeaders-${id}`} className="text-sm font-semibold">Send Headers</label>
        </div>
        {sendHeaders && (
          <div className="space-y-3">
            <div>
              <label htmlFor={`headerMode-${id}`} className="block text-xs font-medium mb-1">Specify Headers</label>
              <select
                id={`headerMode-${id}`}
                value={headerMode}
                onChange={(e) => setHeaderMode(e.target.value)}
                className="w-full p-1 text-xs border rounded"
              >
                <option value="usingFields">Using Fields Below</option>
                <option value="usingJson">Using JSON</option>
              </select>
            </div>
            {headerMode === 'usingFields' ? (
              <div className="space-y-2">
                {headersFields.map((header, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={header.name}
                      onChange={(e) => updateKeyValuePair(setHeadersFields, headersFields, index, 'name', e)}
                      placeholder="Name"
                      className="flex-1 p-1 text-xs border rounded"
                    />
                    <input
                      type="text"
                      value={header.value}
                      onChange={(e) => updateKeyValuePair(setHeadersFields, headersFields, index, 'value', e)}
                      placeholder="Value"
                      className="flex-1 p-1 text-xs border rounded"
                    />
                    <button
                      onClick={() => removeKeyValuePair(setHeadersFields, headersFields, index)}
                      className="p-1 text-xs text-red-500 hover:text-red-700"
                    >
                      ×
                    </button>
                  </div>
                ))}
                <button
                  onClick={() => addKeyValuePair(setHeadersFields, headersFields)}
                  className="w-full p-1 border border-dashed text-xs rounded hover:bg-gray-100"
                >
                  + Add Parameter
                </button>
              </div>
            ) : (
              <div>
                <label htmlFor={`headersJson-${id}`} className="block text-xs font-medium mb-1">JSON Headers</label>
                <textarea
                  id={`headersJson-${id}`}
                  value={headersJson}
                  onChange={(e) => setHeadersJson(e.target.value)}
                  rows={4}
                  className="w-full p-1 text-xs border rounded font-mono resize-y"
                />
              </div>
            )}
            <div className="flex items-center mt-3">
              <input
                id={`lowercaseHeaders-${id}`}
                type="checkbox"
                checked={lowercaseHeaders}
                onChange={(e) => setLowercaseHeaders(e.target.checked)}
                className="mr-2"
              />
              <label htmlFor={`lowercaseHeaders-${id}`} className="text-xs font-medium">Lowercase Headers</label>
            </div>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="border p-3 rounded-md">
        <div className="flex items-center mb-2">
          <input
            id={`sendBody-${id}`}
            type="checkbox"
            checked={sendBody}
            onChange={(e) => setSendBody(e.target.checked)}
            className="mr-2"
          />
          <label htmlFor={`sendBody-${id}`} className="text-sm font-semibold">Send Body</label>
        </div>
        {sendBody && (
          <div className="space-y-3">
            <div>
              <label htmlFor={`bodyContentType-${id}`} className="block text-xs font-medium mb-1">Body Content Type</label>
              <select
                id={`bodyContentType-${id}`}
                value={bodyContentType}
                onChange={(e) => setBodyContentType(e.target.value)}
                className="w-full p-1 text-xs border rounded"
              >
                <option value="formUrlencoded">Form URLencoded</option>
                <option value="formData">Form-Data</option>
                <option value="json">JSON</option>
                <option value="n8nBinaryFile">n8n Binary File</option>
                <option value="raw">Raw</option>
              </select>
            </div>

            {bodyContentType === 'formUrlencoded' && (
              <div className="space-y-2">
                <div>
                  <label htmlFor={`formUrlencodedMode-${id}`} className="block text-xs font-medium mb-1">Specify Body</label>
                  <select
                    id={`formUrlencodedMode-${id}`}
                    value={formUrlencodedMode}
                    onChange={(e) => setFormUrlencodedMode(e.target.value)}
                    className="w-full p-1 text-xs border rounded"
                  >
                    <option value="usingFields">Using Fields Below</option>
                    <option value="usingSingleField">Using Single Field</option>
                  </select>
                </div>
                {formUrlencodedMode === 'usingFields' ? (
                  <div className="space-y-2">
                    {formUrlencodedFields.map((param, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <input
                          type="text"
                          value={param.name}
                          onChange={(e) => updateKeyValuePair(setFormUrlencodedFields, formUrlencodedFields, index, 'name', e)}
                          placeholder="Name"
                          className="flex-1 p-1 text-xs border rounded"
                        />
                        <input
                          type="text"
                          value={param.value}
                          onChange={(e) => updateKeyValuePair(setFormUrlencodedFields, formUrlencodedFields, index, 'value', e)}
                          placeholder="Value"
                          className="flex-1 p-1 text-xs border rounded"
                        />
                        <button
                          onClick={() => removeKeyValuePair(setFormUrlencodedFields, formUrlencodedFields, index)}
                          className="p-1 text-xs text-red-500 hover:text-red-700"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    <button
                      onClick={() => addKeyValuePair(setFormUrlencodedFields, formUrlencodedFields)}
                      className="w-full p-1 border border-dashed text-xs rounded hover:bg-gray-100"
                    >
                      + Add Parameter
                    </button>
                  </div>
                ) : (
                  <div>
                    <label htmlFor={`formUrlencodedSingleField-${id}`} className="block text-xs font-medium mb-1">Body (Single Field)</label>
                    <textarea
                      id={`formUrlencodedSingleField-${id}`}
                      value={formUrlencodedSingleField}
                      onChange={(e) => setFormUrlencodedSingleField(e.target.value)}
                      rows={3}
                      placeholder="field1=value1&field2=value2"
                      className="w-full p-1 text-xs border rounded font-mono resize-y"
                    />
                  </div>
                )}
              </div>
            )}

            {bodyContentType === 'formData' && (
              <div className="space-y-2">
                {formDataParams.map((param, index) => (
                  <div key={index} className="border p-2 rounded relative">
                    <button
                      onClick={() => removeFormDataParam(index)}
                      className="absolute top-1 right-1 p-0.5 text-xs text-red-500 hover:text-red-700"
                    >
                      ×
                    </button>
                    <div className="mb-1">
                      <label className="block text-xs font-medium mb-0.5">Parameter Type</label>
                      <select
                        value={param.type}
                        onChange={(e) => updateFormDataParam(index, 'type', e.target.value as 'formData' | 'n8nBinaryFile')}
                        className="w-full p-1 text-xs border rounded"
                        title="Select the type of parameter"
                      >
                        <option value="formData">Form Data</option>
                        <option value="n8nBinaryFile">n8n Binary File</option>
                      </select>
                    </div>
                    <div className="mb-1">
                      <label className="block text-xs font-medium mb-0.5">Name</label>
                      <input
                        type="text"
                        value={param.name}
                        onChange={(e) => updateFormDataParam(index, 'name', e.target.value)}
                        placeholder="Field Name"
                        className="w-full p-1 text-xs border rounded"
                      />
                    </div>
                    {param.type === 'formData' ? (
                      <div>
                        <label className="block text-xs font-medium mb-0.5">Value</label>
                        <input
                          type="text"
                          value={param.value}
                          onChange={(e) => updateFormDataParam(index, 'value', e.target.value)}
                          placeholder="Value"
                          className="w-full p-1 text-xs border rounded"
                        />
                      </div>
                    ) : (
                      <div>
                        <label className="block text-xs font-medium mb-0.5">Input Data Field Name</label>
                        <input
                          type="text"
                          value={param.inputDataFieldName}
                          onChange={(e) => updateFormDataParam(index, 'inputDataFieldName', e.target.value)}
                          placeholder="e.g., 'fileData'"
                          className="w-full p-1 text-xs border rounded"
                        />
                      </div>
                    )}
                  </div>
                ))}
                <button
                  onClick={addFormDataParam}
                  className="w-full p-1 border border-dashed text-xs rounded hover:bg-gray-100"
                >
                  + Add Parameter
                </button>
              </div>
            )}

            {bodyContentType === 'json' && (
              <div className="space-y-2">
                <div>
                  <label htmlFor={`jsonBodyMode-${id}`} className="block text-xs font-medium mb-1">Specify Body</label>
                  <select
                    id={`jsonBodyMode-${id}`}
                    value={jsonBodyMode}
                    onChange={(e) => setJsonBodyMode(e.target.value)}
                    className="w-full p-1 text-xs border rounded"
                  >
                    <option value="usingFields">Using Fields Below</option>
                    <option value="usingJson">Using JSON</option>
                  </select>
                </div>
                {jsonBodyMode === 'usingFields' ? (
                  <div className="space-y-2">
                    {jsonBodyFields.map((param, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <input
                          type="text"
                          value={param.name}
                          onChange={(e) => updateKeyValuePair(setJsonBodyFields, jsonBodyFields, index, 'name', e)}
                          placeholder="Name"
                          className="flex-1 p-1 text-xs border rounded"
                        />
                        <input
                          type="text"
                          value={param.value}
                          onChange={(e) => updateKeyValuePair(setJsonBodyFields, jsonBodyFields, index, 'value', e)}
                          placeholder="Value"
                          className="flex-1 p-1 text-xs border rounded"
                        />
                        <button
                          onClick={() => removeKeyValuePair(setJsonBodyFields, jsonBodyFields, index)}
                          className="p-1 text-xs text-red-500 hover:text-red-700"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    <button
                      onClick={() => addKeyValuePair(setJsonBodyFields, jsonBodyFields)}
                      className="w-full p-1 border border-dashed text-xs rounded hover:bg-gray-100"
                    >
                      + Add Parameter
                    </button>
                  </div>
                ) : (
                  <div>
                    <label htmlFor={`jsonBodyJson-${id}`} className="block text-xs font-medium mb-1">JSON Body</label>
                    <textarea
                      id={`jsonBodyJson-${id}`}
                      value={jsonBodyJson}
                      onChange={(e) => setJsonBodyJson(e.target.value)}
                      rows={8}
                      className="w-full p-1 text-xs border rounded font-mono resize-y"
                    />
                  </div>
                )}
              </div>
            )}

            {bodyContentType === 'n8nBinaryFile' && (
              <div>
                <label htmlFor={`n8nBinaryFileInputField-${id}`} className="block text-xs font-medium mb-1">Input Data Field Name</label>
                <input
                  id={`n8nBinaryFileInputField-${id}`}
                  type="text"
                  value={n8nBinaryFileInputField}
                  onChange={(e) => setN8nBinaryFileInputField(e.target.value)}
                  placeholder="e.g., 'fileContent'"
                  className="w-full p-1 text-xs border rounded"
                />
                <p className="text-xs text-gray-500 mt-1">The field containing the binary file data.</p>
              </div>
            )}

            {bodyContentType === 'raw' && (
              <div className="space-y-2">
                <div>
                  <label htmlFor={`rawContentType-${id}`} className="block text-xs font-medium mb-1">Content Type</label>
                  <input
                    id={`rawContentType-${id}`}
                    type="text"
                    value={rawContentType}
                    onChange={(e) => setRawContentType(e.target.value)}
                    placeholder="e.g., 'text/plain', 'application/xml'"
                    className="w-full p-1 text-xs border rounded"
                  />
                </div>
                <div>
                  <label htmlFor={`rawBody-${id}`} className="block text-xs font-medium mb-1">Body</label>
                  <textarea
                    id={`rawBody-${id}`}
                    value={rawBody}
                    onChange={(e) => setRawBody(e.target.value)}
                    rows={8}
                    placeholder="Enter raw body content"
                    className="w-full p-1 text-xs border rounded font-mono resize-y"
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Node Options */}
      <div className="border p-3 rounded-md">
        <h4 className="text-sm font-semibold mb-2">Node Options</h4>
        <div className="flex items-center mb-2">
          <input
            id={`ignoreSslIssues-${id}`}
            type="checkbox"
            checked={ignoreSslIssues}
            onChange={(e) => setIgnoreSslIssues(e.target.checked)}
            className="mr-2"
          />
          <label htmlFor={`ignoreSslIssues-${id}`} className="text-xs font-medium">Ignore SSL Issues</label>
        </div>

        <div className="flex items-center mb-2">
          <input
            id={`redirects-${id}`}
            type="checkbox"
            checked={redirects}
            onChange={(e) => setRedirects(e.target.checked)}
            className="mr-2"
          />
          <label htmlFor={`redirects-${id}`} className="text-xs font-medium">Follow Redirects</label>
        </div>
        {redirects && (
          <div className="ml-4 mb-2">
            <label htmlFor={`maxRedirects-${id}`} className="block text-xs font-medium mb-1">Max Redirects</label>
            <input
              id={`maxRedirects-${id}`}
              type="number"
              value={maxRedirects}
              onChange={(e) => setMaxRedirects(parseInt(e.target.value) || 0)}
              min="0"
              className="w-full p-1 text-xs border rounded"
            />
          </div>
        )}

        {/* Response Options */}
        <h5 className="text-xs font-medium mt-3 mb-2">Response Options</h5>
        <div className="flex items-center mb-2">
          <input
            id={`includeResponseHeadersAndStatus-${id}`}
            type="checkbox"
            checked={includeResponseHeadersAndStatus}
            onChange={(e) => setIncludeResponseHeadersAndStatus(e.target.checked)}
            className="mr-2"
          />
          <label htmlFor={`includeResponseHeadersAndStatus-${id}`} className="text-xs font-medium">Include Response Headers and Status</label>
        </div>
        <div className="flex items-center mb-2">
          <input
            id={`neverError-${id}`}
            type="checkbox"
            checked={neverError}
            onChange={(e) => setNeverError(e.target.checked)}
            className="mr-2"
          />
          <label htmlFor={`neverError-${id}`} className="text-xs font-medium">Never Error (Return success regardless of status code)</label>
        </div>
        <div>
          <label htmlFor={`responseFormat-${id}`} className="block text-xs font-medium mb-1">Response Format</label>
          <select
            id={`responseFormat-${id}`}
            value={responseFormat}
            onChange={(e) => setResponseFormat(e.target.value)}
            className="w-full p-1 text-xs border rounded"
          >
            <option value="autodetect">Autodetect</option>
            <option value="file">File</option>
            <option value="json">JSON</option>
            <option value="text">Text</option>
          </select>
        </div>
        {(responseFormat === 'file' || responseFormat === 'text') && (
          <div className="mt-2">
            <label htmlFor={`putOutputInField-${id}`} className="block text-xs font-medium mb-1">Put Output in Field</label>
            <input
              id={`putOutputInField-${id}`}
              type="text"
              value={putOutputInField}
              onChange={(e) => setPutOutputInField(e.target.value)}
              placeholder="e.g., 'responseFile', 'responseText'"
              className="w-full p-1 text-xs border rounded"
            />
          </div>
        )}

        {/* Pagination */}
        <h5 className="text-xs font-medium mt-3 mb-2">Pagination</h5>
        <div>
          <label htmlFor={`paginationMode-${id}`} className="block text-xs font-medium mb-1">Pagination Mode</label>
          <select
            id={`paginationMode-${id}`}
            value={paginationMode}
            onChange={(e) => setPaginationMode(e.target.value)}
            className="w-full p-1 text-xs border rounded"
          >
            <option value="off">Off</option>
            <option value="updateParameter">Update a Parameter in Each Request</option>
            <option value="responseContainsNextUrl">Response Contains Next URL</option>
          </select>
        </div>
        {paginationMode === 'updateParameter' && (
          <div className="mt-2 space-y-2">
            <div>
              <label htmlFor={`paginationParameterName-${id}`} className="block text-xs font-medium mb-1">Parameter Name</label>
              <input
                id={`paginationParameterName-${id}`}
                type="text"
                value={paginationParameterName}
                onChange={(e) => setPaginationParameterName(e.target.value)}
                placeholder="e.g., 'page', 'offset'"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div>
              <label htmlFor={`paginationParameterValue-${id}`} className="block text-xs font-medium mb-1">Parameter Value (Expression)</label>
              <input
                id={`paginationParameterValue-${id}`}
                type="text"
                value={paginationParameterValue}
                onChange={(e) => setPaginationParameterValue(e.target.value)}
                placeholder="e.g., '{{ $pageCount }}', '{{ ($pageCount - 1) * 10 }}'"
                className="w-full p-1 text-xs border rounded font-mono"
              />
              <p className="text-xs text-gray-500 mt-1">Use `$pageCount` for current page number.</p>
            </div>
          </div>
        )}
        {paginationMode === 'responseContainsNextUrl' && (
          <div className="mt-2">
            <label htmlFor={`nextUrlExpression-${id}`} className="block text-xs font-medium mb-1">Next URL Expression</label>
            <input
              id={`nextUrlExpression-${id}`}
              type="text"
              value={nextUrlExpression}
              onChange={(e) => setNextUrlExpression(e.target.value)}
              placeholder="e.g., '{{ $response.headers.nextLink }}', '{{ $response.body.nextPageUrl }}'"
              className="w-full p-1 text-xs border rounded font-mono"
            />
            <p className="text-xs text-gray-500 mt-1">Expression to extract the next URL from the response.</p>
          </div>
        )}

        {/* Proxy */}
        <h5 className="text-xs font-medium mt-3 mb-2">Proxy</h5>
        <div>
          <label htmlFor={`proxy-${id}`} className="block text-xs font-medium mb-1">Proxy URL</label>
          <input
            id={`proxy-${id}`}
            type="text"
            value={proxy}
            onChange={(e) => setProxy(e.target.value)}
            placeholder="http://myproxy.com:8080"
            className="w-full p-1 text-xs border rounded"
          />
        </div>

        {/* Timeout */}
        <h5 className="text-xs font-medium mt-3 mb-2">Timeout</h5>
        <div>
          <label htmlFor={`timeout-${id}`} className="block text-xs font-medium mb-1">Timeout (milliseconds)</label>
          <input
            id={`timeout-${id}`}
            type="number"
            value={timeout}
            onChange={(e) => setTimeout(parseInt(e.target.value) || 0)}
            min="0"
            className="w-full p-1 text-xs border rounded"
          />
          <p className="text-xs text-gray-500 mt-1">Time to wait for the server to send response headers.</p>
        </div>
      </div>

      <button
        className="w-full p-1 bg-teal-600 text-white text-xs rounded hover:bg-teal-700"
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
      color="teal" // Distinct color for HTTP requests
      nodeType="HTTP Request"
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}
