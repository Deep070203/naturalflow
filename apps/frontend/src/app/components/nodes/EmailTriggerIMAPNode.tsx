import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

/**
 * EmailTriggerIMAPNode component.
 * This node acts as a trigger, initiating a workflow upon receiving an email
 * via an IMAP email server.
 */
export function EmailTriggerIMAPNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();
  // State for the selected IMAP credential (placeholder for now)
  const [credential, setCredential] = useState(data.config?.credential || '');
  // State for the mailbox name to monitor
  const [mailboxName, setMailboxName] = useState(data.config?.mailboxName || 'INBOX');
  // State for the action to perform on the email after receipt
  const [action, setAction] = useState(data.config?.action || 'none');
  // State for whether to download attachments
  const [downloadAttachments, setDownloadAttachments] = useState(data.config?.downloadAttachments ?? false);
  // State for the format of the returned email message
  const [format, setFormat] = useState(data.config?.format || 'resolved');
  // State for custom email fetching rules
  const [customEmailRules, setCustomEmailRules] = useState(data.config?.customEmailRules || '');
  // State for force reconnect interval
  const [forceReconnectMinutes, setForceReconnectMinutes] = useState(data.config?.forceReconnectMinutes || 0);

  /**
   * Saves the current configuration of the Email Trigger (IMAP) node.
   */
  const saveConfig = () => {
    data.config = {
      credential,
      mailboxName,
      action,
      downloadAttachments,
      format,
      customEmailRules,
      forceReconnectMinutes,
    };
    setNodes(nodes =>
      nodes.map(node =>
        node.id === id ? { ...node, data: { ...node.data } } : node
      )
    );
  };

  /**
   * Defines the content of the configuration panel for the Email Trigger (IMAP) node.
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
          <option value="">-- Select Credential --</option>
          {/* In a real app, this would be populated dynamically from available credentials */}
          <option value="myImapAccount">My IMAP Account</option>
          <option value="office365">Office 365 IMAP</option>
        </select>
        <p className="text-xs text-gray-500 mt-1">Select or create an IMAP credential.</p>
      </div>

      <div>
        <label htmlFor={`mailboxName-${id}`} className="block text-xs font-medium mb-1">Mailbox Name</label>
        <input
          id={`mailboxName-${id}`}
          type="text"
          value={mailboxName}
          onChange={(e) => setMailboxName(e.target.value)}
          placeholder="e.g., INBOX, Sent, 'My Folder'"
          className="w-full p-1 text-xs border rounded"
        />
        <p className="text-xs text-gray-500 mt-1">Enter the mailbox from which to receive emails.</p>
      </div>

      <div>
        <label htmlFor={`action-${id}`} className="block text-xs font-medium mb-1">Action</label>
        <select
          id={`action-${id}`}
          value={action}
          onChange={(e) => setAction(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="none">None (Leave unread)</option>
          <option value="markAsRead">Mark as Read</option>
        </select>
        <p className="text-xs text-gray-500 mt-1">Choose whether to mark email as read.</p>
      </div>

      <div className="flex items-center">
        <input
          id={`downloadAttachments-${id}`}
          type="checkbox"
          checked={downloadAttachments}
          onChange={(e) => setDownloadAttachments(e.target.checked)}
          className="mr-2"
        />
        <label htmlFor={`downloadAttachments-${id}`} className="text-xs font-medium">Download Attachments</label>
        <p className="text-xs text-gray-500 ml-2">(Increases processing if enabled)</p>
      </div>

      <div>
        <label htmlFor={`format-${id}`} className="block text-xs font-medium mb-1">Format</label>
        <select
          id={`format-${id}`}
          value={format}
          onChange={(e) => setFormat(e.target.value)}
          className="w-full p-1 text-xs border rounded"
        >
          <option value="raw">RAW</option>
          <option value="resolved">Resolved</option>
          <option value="simple">Simple</option>
        </select>
        <p className="text-xs text-gray-500 mt-1">Choose the format to return the email message in.</p>
      </div>

      <hr className="my-2 border-gray-200" />
      <h4 className="text-sm font-medium">Node Options</h4>

      <div>
        <label htmlFor={`customEmailRules-${id}`} className="block text-xs font-medium mb-1">Custom Email Rules</label>
        <textarea
          id={`customEmailRules-${id}`}
          value={customEmailRules}
          onChange={(e) => setCustomEmailRules(e.target.value)}
          placeholder={`e.g., [['FROM', 'sender@example.com'], ['SUBJECT', 'Important']]`}
          rows={3}
          className="w-full p-1 text-xs border rounded font-mono resize-y"
        />
        <p className="text-xs text-gray-500 mt-1">Enter custom email fetching rules (IMAP search criteria).</p>
      </div>

      <div>
        <label htmlFor={`forceReconnectMinutes-${id}`} className="block text-xs font-medium mb-1">Force Reconnect Every (minutes)</label>
        <input
          id={`forceReconnectMinutes-${id}`}
          type="number"
          value={forceReconnectMinutes}
          onChange={(e) => setForceReconnectMinutes(parseInt(e.target.value) || 0)}
          min="0"
          className="w-full p-1 text-xs border rounded"
        />
        <p className="text-xs text-gray-500 mt-1">Set an interval in minutes to force IMAP reconnection (0 for never).</p>
      </div>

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
      color="orange" // Distinct color for email triggers
      nodeType="Email Trigger (IMAP)"
      hasTargetHandle={false} // It's a trigger, no incoming connections
      hasSourceHandle={true}  // It initiates a flow
      configPanel={configPanel}
    />
  );
}