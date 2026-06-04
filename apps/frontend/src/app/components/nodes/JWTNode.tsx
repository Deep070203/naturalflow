import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * JWTNode component.
 * This node allows working with JSON Web Tokens (JWTs) including decoding, signing, and verifying.
 * Its configuration panel is dynamic based on the selected operation.
 */
export function JWTNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for the main JWT operation
  const [operation, setOperation] = useState(data.config?.operation || 'decode');
  // State for JWT credential (for Sign/Verify)
  const [credential, setCredential] = useState(data.config?.credential || '');
  // State for the JWT token string (for Decode/Verify)
  const [token, setToken] = useState(data.config?.token || '');

  // States for 'Sign' operation
  const [useJsonToBuildPayload, setUseJsonToBuildPayload] = useState(data.config?.useJsonToBuildPayload ?? false);
  const [payloadJson, setPayloadJson] = useState(data.config?.payloadJson || '{\n  "userId": "123",\n  "role": "admin"\n}');
  // Individual claims for 'Sign' if not using JSON
  const [audience, setAudience] = useState(data.config?.audience || '');
  const [expiresIn, setExpiresIn] = useState(data.config?.expiresIn || '');
  const [issuer, setIssuer] = useState(data.config?.issuer || '');
  const [jwtId, setJwtId] = useState(data.config?.jwtId || '');
  const [notBefore, setNotBefore] = useState(data.config?.notBefore || '');
  const [subject, setSubject] = useState(data.config?.subject || '');

  // States for 'Sign' and 'Verify' options
  const [overrideAlgorithm, setOverrideAlgorithm] = useState(data.config?.overrideAlgorithm || '');

  // States for 'Decode' and 'Verify' options
  const [returnAdditionalInfo, setReturnAdditionalInfo] = useState(data.config?.returnAdditionalInfo ?? false);

  // States for 'Verify' options
  const [ignoreExpiration, setIgnoreExpiration] = useState(data.config?.ignoreExpiration ?? false);
  const [ignoreNotBeforeClaim, setIgnoreNotBeforeClaim] = useState(data.config?.ignoreNotBeforeClaim ?? false);
  const [clockTolerance, setClockTolerance] = useState(data.config?.clockTolerance || 0);

  /**
   * Saves the current configuration of the JWT node.
   */
  const saveConfig = () => {
    let config: NodeData['config'] = { operation };

    switch (operation) {
      case 'decode':
        config = { ...config, token, returnAdditionalInfo };
        break;
      case 'sign':
        config = { ...config, credential, useJsonToBuildPayload, overrideAlgorithm };
        if (useJsonToBuildPayload) {
          config = { ...config, payloadJson };
        } else {
          config = { ...config, audience, expiresIn, issuer, jwtId, notBefore, subject };
        }
        break;
      case 'verify':
        config = {
          ...config,
          credential,
          token,
          returnAdditionalInfo,
          ignoreExpiration,
          ignoreNotBeforeClaim,
          clockTolerance,
          overrideAlgorithm,
        };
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
   * Renders operation-specific fields for the JWT node.
   */
  const renderOperationFields = () => {
    switch (operation) {
      case 'decode':
        return (
          <>
            <div>
              <label htmlFor={`token-${id}`} className="block text-xs font-medium mb-1">Token</label>
              <textarea
                id={`token-${id}`}
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Enter JWT to decode"
                rows={5}
                className="w-full p-1 text-xs border rounded font-mono resize-y"
              />
            </div>
            <div className="flex items-center">
              <input
                id={`returnAdditionalInfo-${id}`}
                type="checkbox"
                checked={returnAdditionalInfo}
                onChange={(e) => setReturnAdditionalInfo(e.target.checked)}
                className="mr-2"
              />
              <label htmlFor={`returnAdditionalInfo-${id}`} className="text-xs font-medium">Return Additional Info (Header & Signature)</label>
            </div>
          </>
        );
      case 'sign':
        return (
          <>
            <div>
              <label htmlFor={`credential-${id}`} className="block text-xs font-medium mb-1">Credential to connect with</label>
              <select
                id={`credential-${id}`}
                value={credential}
                onChange={(e) => setCredential(e.target.value)}
                className="w-full p-1 text-xs border rounded"
              >
                <option value="">-- Select JWT Credential --</option>
                {/* Populate dynamically */}
                <option value="myJwtSecret">My JWT Secret</option>
              </select>
            </div>

            <div className="flex items-center">
              <input
                id={`useJsonToBuildPayload-${id}`}
                type="checkbox"
                checked={useJsonToBuildPayload}
                onChange={(e) => setUseJsonToBuildPayload(e.target.checked)}
                className="mr-2"
              />
              <label htmlFor={`useJsonToBuildPayload-${id}`} className="text-xs font-medium">Use JSON to Build Payload</label>
            </div>

            {useJsonToBuildPayload ? (
              <div>
                <label htmlFor={`payloadJson-${id}`} className="block text-xs font-medium mb-1">Payload Claims (JSON)</label>
                <textarea
                  id={`payloadJson-${id}`}
                  value={payloadJson}
                  onChange={(e) => setPayloadJson(e.target.value)}
                  placeholder="Enter JSON payload"
                  rows={8}
                  className="w-full p-1 text-xs border rounded font-mono resize-y"
                />
              </div>
            ) : (
              <div className="space-y-2 border p-2 rounded">
                <h5 className="text-xs font-medium mb-1">Payload Claims (Individual)</h5>
                <div>
                  <label htmlFor={`audience-${id}`} className="block text-xs font-medium mb-0.5">Audience (aud)</label>
                  <input type="text" value={audience} onChange={(e) => setAudience(e.target.value)} className="w-full p-1 text-xs border rounded" title='Audience of the JWT' />
                </div>
                <div>
                  <label htmlFor={`expiresIn-${id}`} className="block text-xs font-medium mb-0.5">Expires In (exp)</label>
                  <input type="text" value={expiresIn} onChange={(e) => setExpiresIn(e.target.value)} placeholder="e.g., '1h', '30m', '1d'" className="w-full p-1 text-xs border rounded" />
                </div>
                <div>
                  <label htmlFor={`issuer-${id}`} className="block text-xs font-medium mb-0.5">Issuer (iss)</label>
                  <input type="text" value={issuer} onChange={(e) => setIssuer(e.target.value)} className="w-full p-1 text-xs border rounded" title='Issuer of the JWT' />
                </div>
                <div>
                  <label htmlFor={`jwtId-${id}`} className="block text-xs font-medium mb-0.5">JWT ID (jti)</label>
                  <input type="text" value={jwtId} onChange={(e) => setJwtId(e.target.value)} className="w-full p-1 text-xs border rounded" title='Unique identifier for the JWT' />
                </div>
                <div>
                  <label htmlFor={`notBefore-${id}`} className="block text-xs font-medium mb-0.5">Not Before (nbf)</label>
                  <input type="text" value={notBefore} onChange={(e) => setNotBefore(e.target.value)} placeholder="e.g., '5m'" className="w-full p-1 text-xs border rounded" />
                </div>
                <div>
                  <label htmlFor={`subject-${id}`} className="block text-xs font-medium mb-0.5">Subject (sub)</label>
                  <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full p-1 text-xs border rounded" title='Subject of the JWT' />
                </div>
              </div>
            )}
            <div>
              <label htmlFor={`overrideAlgorithm-${id}`} className="block text-xs font-medium mb-1">Override Algorithm</label>
              <input
                id={`overrideAlgorithm-${id}`}
                type="text"
                value={overrideAlgorithm}
                onChange={(e) => setOverrideAlgorithm(e.target.value)}
                placeholder="e.g., 'HS256', 'RS256'"
                className="w-full p-1 text-xs border rounded"
              />
              <p className="text-xs text-gray-500 mt-1">Overrides the algorithm set in the credential.</p>
            </div>
          </>
        );
      case 'verify':
        return (
          <>
            <div>
              <label htmlFor={`credential-${id}`} className="block text-xs font-medium mb-1">Credential to connect with</label>
              <select
                id={`credential-${id}`}
                value={credential}
                onChange={(e) => setCredential(e.target.value)}
                className="w-full p-1 text-xs border rounded"
              >
                <option value="">-- Select JWT Credential --</option>
                {/* Populate dynamically */}
                <option value="myJwtSecret">My JWT Secret</option>
              </select>
            </div>
            <div>
              <label htmlFor={`token-${id}`} className="block text-xs font-medium mb-1">Token</label>
              <textarea
                id={`token-${id}`}
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Enter JWT to verify"
                rows={5}
                className="w-full p-1 text-xs border rounded font-mono resize-y"
              />
            </div>
            <div className="flex items-center">
              <input
                id={`returnAdditionalInfo-${id}`}
                type="checkbox"
                checked={returnAdditionalInfo}
                onChange={(e) => setReturnAdditionalInfo(e.target.checked)}
                className="mr-2"
              />
              <label htmlFor={`returnAdditionalInfo-${id}`} className="text-xs font-medium">Return Additional Info (Header & Signature)</label>
            </div>
            <div className="flex items-center">
              <input
                id={`ignoreExpiration-${id}`}
                type="checkbox"
                checked={ignoreExpiration}
                onChange={(e) => setIgnoreExpiration(e.target.checked)}
                className="mr-2"
              />
              <label htmlFor={`ignoreExpiration-${id}`} className="text-xs font-medium">Ignore Expiration (exp)</label>
            </div>
            <div className="flex items-center">
              <input
                id={`ignoreNotBeforeClaim-${id}`}
                type="checkbox"
                checked={ignoreNotBeforeClaim}
                onChange={(e) => setIgnoreNotBeforeClaim(e.target.checked)}
                className="mr-2"
              />
              <label htmlFor={`ignoreNotBeforeClaim-${id}`} className="text-xs font-medium">Ignore Not Before Claim (nbf)</label>
            </div>
            <div>
              <label htmlFor={`clockTolerance-${id}`} className="block text-xs font-medium mb-1">Clock Tolerance (seconds)</label>
              <input
                id={`clockTolerance-${id}`}
                type="number"
                value={clockTolerance}
                onChange={(e) => setClockTolerance(parseInt(e.target.value) || 0)}
                min="0"
                className="w-full p-1 text-xs border rounded"
              />
              <p className="text-xs text-gray-500 mt-1">Seconds to tolerate for 'nbf' and 'exp' claims.</p>
            </div>
            <div>
              <label htmlFor={`overrideAlgorithm-${id}`} className="block text-xs font-medium mb-1">Override Algorithm</label>
              <input
                id={`overrideAlgorithm-${id}`}
                type="text"
                value={overrideAlgorithm}
                onChange={(e) => setOverrideAlgorithm(e.target.value)}
                placeholder="e.g., 'HS256', 'RS256'"
                className="w-full p-1 text-xs border rounded"
              />
              <p className="text-xs text-gray-500 mt-1">Overrides the algorithm set in the credential.</p>
            </div>
          </>
        );
      default:
        return <p className="text-xs text-gray-500">Select an operation to configure.</p>;
    }
  };

  /**
   * Defines the content of the configuration panel for the JWT node.
   */
  const configPanel = (
    <div className="space-y-3">
      <div>
        <label htmlFor={`operation-${id}`} className="block text-xs font-medium mb-1">Operation</label>
        <select
          id={`operation-${id}`}
          value={operation}
          onChange={(e) => setOperation(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="decode">Decode</option>
          <option value="sign">Sign</option>
          <option value="verify">Verify</option>
        </select>
      </div>

      {renderOperationFields()}

      <button
        className="w-full p-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700"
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
      color="blue" // Distinct color for JWT operations
      nodeType="JWT"
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}
