import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * LDAPNode component.
 * This node allows interaction with LDAP servers to perform operations like
 * comparing, creating, deleting, renaming, searching, and updating entries.
 * Its configuration panel is highly dynamic based on the selected operation.
 */
export function LDAPNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for the selected LDAP operation
  const [operation, setOperation] = useState(data.config?.operation || 'search');
  // State for LDAP credential (common to all operations)
  const [credential, setCredential] = useState(data.config?.credential || '');

  // Operation-specific states

  // Compare
  const [compareDn, setCompareDn] = useState(data.config?.compareDn || '');
  const [attributeId, setAttributeId] = useState(data.config?.attributeId || '');
  const [attributeValue, setAttributeValue] = useState(data.config?.attributeValue || '');

  // Create
  const [createDn, setCreateDn] = useState(data.config?.createDn || '');
  const [createAttributes, setCreateAttributes] = useState(data.config?.createAttributes || [{ id: '', value: '' }]);

  // Delete
  const [deleteDn, setDeleteDn] = useState(data.config?.deleteDn || '');

  // Rename
  const [oldDn, setOldDn] = useState(data.config?.oldDn || '');
  const [newDn, setNewDn] = useState(data.config?.newDn || '');

  // Search
  const [baseDn, setBaseDn] = useState(data.config?.baseDn || '');
  const [searchFor, setSearchFor] = useState(data.config?.searchFor || '');
  const [searchAttribute, setSearchAttribute] = useState(data.config?.searchAttribute || '');
  const [searchText, setSearchText] = useState(data.config?.searchText || '');
  const [returnAll, setReturnAll] = useState(data.config?.returnAll ?? true);
  const [limit, setLimit] = useState(data.config?.limit || 10);
  const [attributeNamesOrIds, setAttributeNamesOrIds] = useState(data.config?.attributeNamesOrIds || ''); // Comma-separated
  const [pageSize, setPageSize] = useState(data.config?.pageSize || 0);
  const [scope, setScope] = useState(data.config?.scope || 'wholeSubtree'); // 'baseTree', 'singleLevel', 'wholeSubtree'

  // Update
  const [updateDn, setUpdateDn] = useState(data.config?.updateDn || '');
  const [updateMode, setUpdateMode] = useState(data.config?.updateMode || 'replace'); // 'add', 'remove', 'replace'
  const [updateAttributes, setUpdateAttributes] = useState(data.config?.updateAttributes || [{ id: '', value: '' }]);

  /**
   * Helper to add a new attribute row for Create/Update operations.
   */
  const addAttribute = (setter: React.Dispatch<React.SetStateAction<{ id: string; value: string; }[]>>, currentAttributes: { id: string; value: string; }[]) => {
    setter([...currentAttributes, { id: '', value: '' }]);
  };

  /**
   * Helper to update an attribute row for Create/Update operations.
   */
  const updateAttribute = (setter: React.Dispatch<React.SetStateAction<{ id: string; value: string; }[]>>, currentAttributes: { id: string; value: string; }[], index: number, type: 'id' | 'value', e: React.ChangeEvent<HTMLInputElement>) => {
    const newAttributes = [...currentAttributes];
    newAttributes[index][type] = e.target.value;
    setter(newAttributes);
  };

  /**
   * Helper to remove an attribute row for Create/Update operations.
   */
  const removeAttribute = (setter: React.Dispatch<React.SetStateAction<{ id: string; value: string; }[]>>, currentAttributes: { id: string; value: string; }[], index: number) => {
    const newAttributes = currentAttributes.filter((_, i) => i !== index);
    setter(newAttributes);
  };

  /**
   * Saves the current configuration of the LDAP node.
   */
  const saveConfig = () => {
    let config: NodeData['config'] = { operation, credential };

    switch (operation) {
      case 'compare':
        config = { ...config, compareDn, attributeId, attributeValue };
        break;
      case 'create':
        config = { ...config, createDn, createAttributes };
        break;
      case 'delete':
        config = { ...config, deleteDn };
        break;
      case 'rename':
        config = { ...config, oldDn, newDn };
        break;
      case 'search':
        config = { ...config, baseDn, searchFor, searchAttribute, searchText, returnAll, attributeNamesOrIds, pageSize, scope };
        if (!returnAll) {
          config = { ...config, limit };
        }
        break;
      case 'update':
        config = { ...config, updateDn, updateMode, updateAttributes };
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
   * Renders operation-specific fields for the LDAP node.
   */
  const renderOperationFields = () => {
    switch (operation) {
      case 'compare':
        return (
          <>
            <div>
              <label htmlFor={`compareDn-${id}`} className="block text-xs font-medium mb-1">DN</label>
              <input
                id={`compareDn-${id}`}
                type="text"
                value={compareDn}
                onChange={(e) => setCompareDn(e.target.value)}
                placeholder="e.g., cn=John Doe,ou=users,dc=example,dc=com"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div>
              <label htmlFor={`attributeId-${id}`} className="block text-xs font-medium mb-1">Attribute ID</label>
              <input
                id={`attributeId-${id}`}
                type="text"
                value={attributeId}
                onChange={(e) => setAttributeId(e.target.value)}
                placeholder="e.g., mail"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div>
              <label htmlFor={`attributeValue-${id}`} className="block text-xs font-medium mb-1">Value</label>
              <input
                id={`attributeValue-${id}`}
                type="text"
                value={attributeValue}
                onChange={(e) => setAttributeValue(e.target.value)}
                placeholder="e.g., john.doe@example.com"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
          </>
        );
      case 'create':
        return (
          <>
            <div>
              <label htmlFor={`createDn-${id}`} className="block text-xs font-medium mb-1">DN</label>
              <input
                id={`createDn-${id}`}
                type="text"
                value={createDn}
                onChange={(e) => setCreateDn(e.target.value)}
                placeholder="e.g., cn=New User,ou=users,dc=example,dc=com"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <h5 className="text-xs font-medium mt-3">Attributes</h5>
            <div className="space-y-2">
              {createAttributes.map((attr, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={attr.id}
                    onChange={(e) => updateAttribute(setCreateAttributes, createAttributes, index, 'id', e)}
                    placeholder="Attribute ID"
                    className="flex-1 p-1 text-xs border rounded"
                  />
                  <input
                    type="text"
                    value={attr.value}
                    onChange={(e) => updateAttribute(setCreateAttributes, createAttributes, index, 'value', e)}
                    placeholder="Value"
                    className="flex-1 p-1 text-xs border rounded"
                  />
                  <button
                    onClick={() => removeAttribute(setCreateAttributes, createAttributes, index)}
                    className="p-1 text-xs text-red-500 hover:text-red-700"
                  >
                    ×
                  </button>
                </div>
              ))}
              <button
                onClick={() => addAttribute(setCreateAttributes, createAttributes)}
                className="w-full p-1 border border-dashed text-xs rounded hover:bg-gray-100"
              >
                + Add Attribute
              </button>
            </div>
          </>
        );
      case 'delete':
        return (
          <div>
            <label htmlFor={`deleteDn-${id}`} className="block text-xs font-medium mb-1">DN</label>
            <input
              id={`deleteDn-${id}`}
              type="text"
              value={deleteDn}
              onChange={(e) => setDeleteDn(e.target.value)}
              placeholder="e.g., cn=Old User,ou=users,dc=example,dc=com"
              className="w-full p-1 text-xs border rounded"
            />
          </div>
        );
      case 'rename':
        return (
          <>
            <div>
              <label htmlFor={`oldDn-${id}`} className="block text-xs font-medium mb-1">DN (Current)</label>
              <input
                id={`oldDn-${id}`}
                type="text"
                value={oldDn}
                onChange={(e) => setOldDn(e.target.value)}
                placeholder="e.g., cn=Old Name,ou=users,dc=example,dc=com"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div>
              <label htmlFor={`newDn-${id}`} className="block text-xs font-medium mb-1">New DN</label>
              <input
                id={`newDn-${id}`}
                type="text"
                value={newDn}
                onChange={(e) => setNewDn(e.target.value)}
                placeholder="e.g., cn=New Name,ou=users,dc=example,dc=com"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
          </>
        );
      case 'search':
        return (
          <>
            <div>
              <label htmlFor={`baseDn-${id}`} className="block text-xs font-medium mb-1">Base DN</label>
              <input
                id={`baseDn-${id}`}
                type="text"
                value={baseDn}
                onChange={(e) => setBaseDn(e.target.value)}
                placeholder="e.g., ou=users,dc=example,dc=com"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div>
              <label htmlFor={`searchFor-${id}`} className="block text-xs font-medium mb-1">Search For (Object Class)</label>
              <input
                id={`searchFor-${id}`}
                type="text"
                value={searchFor}
                onChange={(e) => setSearchFor(e.target.value)}
                placeholder="e.g., user, group"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div>
              <label htmlFor={`searchAttribute-${id}`} className="block text-xs font-medium mb-1">Attribute to Search</label>
              <input
                id={`searchAttribute-${id}`}
                type="text"
                value={searchAttribute}
                onChange={(e) => setSearchAttribute(e.target.value)}
                placeholder="e.g., mail, cn"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div>
              <label htmlFor={`searchText-${id}`} className="block text-xs font-medium mb-1">Search Text</label>
              <input
                id={`searchText-${id}`}
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="e.g., john.doe*, *example.com"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div className="flex items-center">
              <input
                id={`returnAll-${id}`}
                type="checkbox"
                checked={returnAll}
                onChange={(e) => setReturnAll(e.target.checked)}
                className="mr-2"
              />
              <label htmlFor={`returnAll-${id}`} className="text-xs font-medium">Return All Results</label>
            </div>
            {!returnAll && (
              <div>
                <label htmlFor={`limit-${id}`} className="block text-xs font-medium mb-1">Limit</label>
                <input
                  id={`limit-${id}`}
                  type="number"
                  value={limit}
                  onChange={(e) => setLimit(parseInt(e.target.value) || 0)}
                  min="0"
                  className="w-full p-1 text-xs border rounded"
                />
              </div>
            )}
            <h5 className="text-xs font-medium mt-3">Search Options</h5>
            <div>
              <label htmlFor={`attributeNamesOrIds-${id}`} className="block text-xs font-medium mb-1">Attribute Names or IDs (comma-separated)</label>
              <input
                id={`attributeNamesOrIds-${id}`}
                type="text"
                value={attributeNamesOrIds}
                onChange={(e) => setAttributeNamesOrIds(e.target.value)}
                placeholder="e.g., cn, mail, telephoneNumber"
                className="w-full p-1 text-xs border rounded"
              />
              <p className="text-xs text-gray-500 mt-1">Attributes to return. Leave blank for all.</p>
            </div>
            <div>
              <label htmlFor={`pageSize-${id}`} className="block text-xs font-medium mb-1">Page Size (0 to disable paging)</label>
              <input
                id={`pageSize-${id}`}
                type="number"
                value={pageSize}
                onChange={(e) => setPageSize(parseInt(e.target.value) || 0)}
                min="0"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div>
              <label htmlFor={`scope-${id}`} className="block text-xs font-medium mb-1">Scope</label>
              <select
                id={`scope-${id}`}
                value={scope}
                onChange={(e) => setScope(e.target.value)}
                className="w-full p-1 text-xs border rounded"
              >
                <option value="baseTree">Base Tree (Subordinates only)</option>
                <option value="singleLevel">Single Level (Immediate children)</option>
                <option value="wholeSubtree">Whole Subtree (Base DN and all subordinates)</option>
              </select>
            </div>
          </>
        );
      case 'update':
        return (
          <>
            <div>
              <label htmlFor={`updateDn-${id}`} className="block text-xs font-medium mb-1">DN</label>
              <input
                id={`updateDn-${id}`}
                type="text"
                value={updateDn}
                onChange={(e) => setUpdateDn(e.target.value)}
                placeholder="e.g., cn=John Doe,ou=users,dc=example,dc=com"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div>
              <label htmlFor={`updateMode-${id}`} className="block text-xs font-medium mb-1">Update Attributes</label>
              <select
                id={`updateMode-${id}`}
                value={updateMode}
                onChange={(e) => setUpdateMode(e.target.value)}
                className="w-full p-1 text-xs border rounded"
              >
                <option value="add">Add</option>
                <option value="remove">Remove</option>
                <option value="replace">Replace</option>
              </select>
            </div>
            <h5 className="text-xs font-medium mt-3">Attributes to Update</h5>
            <div className="space-y-2">
              {updateAttributes.map((attr, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={attr.id}
                    onChange={(e) => updateAttribute(setUpdateAttributes, updateAttributes, index, 'id', e)}
                    placeholder="Attribute ID"
                    className="flex-1 p-1 text-xs border rounded"
                  />
                  <input
                    type="text"
                    value={attr.value}
                    onChange={(e) => updateAttribute(setUpdateAttributes, updateAttributes, index, 'value', e)}
                    placeholder="Value"
                    className="flex-1 p-1 text-xs border rounded"
                  />
                  <button
                    onClick={() => removeAttribute(setUpdateAttributes, updateAttributes, index)}
                    className="p-1 text-xs text-red-500 hover:text-red-700"
                  >
                    ×
                  </button>
                </div>
              ))}
              <button
                onClick={() => addAttribute(setUpdateAttributes, updateAttributes)}
                className="w-full p-1 border border-dashed text-xs rounded hover:bg-gray-100"
              >
                + Add Attribute
              </button>
            </div>
          </>
        );
      default:
        return <p className="text-xs text-gray-500">Select an operation to configure.</p>;
    }
  };

  /**
   * Defines the content of the configuration panel for the LDAP node.
   */
  const configPanel = (
    <div className="space-y-3">
      <div>
        <label htmlFor={`credential-${id}`} className="block text-xs font-medium mb-1">Credential to connect with</label>
        <select
          id={`credential-${id}`}
          value={credential}
          onChange={(e) => setCredential(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="">-- Select LDAP Credential --</option>
          {/* In a real app, this would be populated dynamically from available credentials */}
          <option value="myLdapServer">My LDAP Server</option>
          <option value="azureAdds">Azure ADDS</option>
        </select>
        <p className="text-xs text-gray-500 mt-1">Select or create an LDAP credential.</p>
      </div>

      <div>
        <label htmlFor={`operation-${id}`} className="block text-xs font-medium mb-1">Operation</label>
        <select
          id={`operation-${id}`}
          value={operation}
          onChange={(e) => setOperation(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="search">Search LDAP</option>
          <option value="create">Create a new entry</option>
          <option value="update">Update attributes</option>
          <option value="delete">Delete an entry</option>
          <option value="rename">Rename the DN of an existing entry</option>
          <option value="compare">Compare an attribute</option>
        </select>
      </div>

      {renderOperationFields()}

      <button
        className="w-full p-1 bg-blue-800 text-white text-xs rounded hover:bg-blue-900"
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
      color="blue" // Distinct color for LDAP operations
      nodeType="LDAP"
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}
