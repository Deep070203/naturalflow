import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';
import { Mail } from 'lucide-react';

// Reusing FormField interface from FormNode for Custom Form type
interface FormField {
  fieldLabel: string;
  fieldType: 'customHtml' | 'date' | 'dropdown' | 'email' | 'file' | 'hiddenField' | 'number' | 'password' | 'text' | 'textarea';
  placeholder?: string;
  requiredField?: boolean;
  formatDate?: string;
  fieldOptions?: { values: { option: string }[] };
  multipleChoice?: boolean;
  multipleFiles?: boolean;
  acceptFileTypes?: string;
  htmlContent?: string;
  elementName?: string;
  fieldValue?: string;
}

/**
 * SendEmailNode component.
 * This node allows sending emails via an SMTP server, with options for
 * attachments, CC/BCC, and even waiting for a response with custom forms.
 */
export function EmailNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();

  // Core Email Parameters
  const [credential, setCredential] = useState(data.config?.credential || '');
  const [operation, setOperation] = useState(data.config?.operation || 'send'); // 'send' or 'sendAndWaitForResponse'
  const [fromEmail, setFromEmail] = useState(data.config?.fromEmail || '');
  const [toEmail, setToEmail] = useState(data.config?.toEmail || '');
  const [subject, setSubject] = useState(data.config?.subject || '');
  const [emailFormat, setEmailFormat] = useState(data.config?.emailFormat || 'text'); // 'text', 'html', 'both' (for 'send' operation)

  // Node Options
  const [appendAttribution, setAppendAttribution] = useState(data.config?.appendAttribution ?? true);
  const [attachments, setAttachments] = useState(data.config?.attachments || ''); // Comma-separated binary properties
  const [ccEmail, setCcEmail] = useState(data.config?.ccEmail || '');
  const [bccEmail, setBccEmail] = useState(data.config?.bccEmail || '');
  const [ignoreSslIssues, setIgnoreSslIssues] = useState(data.config?.ignoreSslIssues ?? false);
  const [replyTo, setReplyTo] = useState(data.config?.replyTo || '');

  // 'Send and Wait for Response' specific parameters
  const [responseType, setResponseType] = useState(data.config?.responseType || 'approval'); // 'approval', 'freeText', 'customForm'

  // Approval specific
  const [typeOfApproval, setTypeOfApproval] = useState(data.config?.typeOfApproval || 'approveOnly'); // 'approveOnly', 'approveAndDisapprove'
  const [approveButtonLabel, setApproveButtonLabel] = useState(data.config?.approveButtonLabel || 'Approve');
  const [declineButtonLabel, setDeclineButtonLabel] = useState(data.config?.declineButtonLabel || 'Decline');
  const [approveButtonStyle, setApproveButtonStyle] = useState(data.config?.approveButtonStyle || 'primary'); // 'primary', 'secondary'
  const [declineButtonStyle, setDeclineButtonStyle] = useState(data.config?.declineButtonStyle || 'secondary'); // 'primary', 'secondary'

  // Free Text / Custom Form common
  const [messageButtonLabel, setMessageButtonLabel] = useState(data.config?.messageButtonLabel || 'Respond');
  const [responseFormTitle, setResponseFormTitle] = useState(data.config?.responseFormTitle || 'Your Response');
  const [responseFormDescription, setResponseFormDescription] = useState(data.config?.responseFormDescription || 'Please provide your feedback.');
  const [responseFormButtonLabel, setResponseFormButtonLabel] = useState(data.config?.responseFormButtonLabel || 'Submit');

  // Custom Form specific
  const [customFormElements, setCustomFormElements] = useState<FormField[]>(data.config?.customFormElements || []);

  // Common to all response types
  const [limitWaitTime, setLimitWaitTime] = useState(data.config?.limitWaitTime ?? false);
  const [waitTimeValue, setWaitTimeValue] = useState(data.config?.waitTimeValue || 1);
  const [waitTimeUnit, setWaitTimeUnit] = useState(data.config?.waitTimeUnit || 'hours'); // 'minutes', 'hours', 'days', 'specificTime'
  const [specificWaitTime, setSpecificWaitTime] = useState(data.config?.specificWaitTime || '17:00'); // HH:mm format

  // --- Helper functions for Custom Form elements (reused from FormNode) ---
  const addCustomFormElement = (type: FormField['fieldType']) => {
    let newElement: FormField = { fieldLabel: '', fieldType: type };
    if (type === 'dropdown') {
      newElement.fieldOptions = { values: [{ option: 'Option 1' }] };
    } else if (type === 'file') {
      newElement.acceptFileTypes = '.pdf, .jpg, .png';
    } else if (type === 'customHtml') {
      newElement.htmlContent = '<p>Your custom HTML here.</p>';
      newElement.fieldLabel = 'Custom HTML';
    } else if (type === 'hiddenField') {
      newElement.fieldValue = '';
      newElement.fieldLabel = 'hiddenField';
    }
    setCustomFormElements([...customFormElements, newElement]);
  };

  const updateCustomFormElement = (index: number, key: keyof FormField, value: any) => {
    const newElements = [...customFormElements];
    (newElements[index] as any)[key] = value;
    setCustomFormElements(newElements);
  };

  const removeCustomFormElement = (index: number) => {
    const newElements = customFormElements.filter((_, i) => i !== index);
    setCustomFormElements(newElements);
  };

  const addCustomFormDropdownOption = (elementIndex: number) => {
    const newElements = [...customFormElements];
    if (newElements[elementIndex].fieldType === 'dropdown' && newElements[elementIndex].fieldOptions) {
      newElements[elementIndex].fieldOptions?.values.push({ option: '' });
      setCustomFormElements(newElements);
    }
  };

  const updateCustomFormDropdownOption = (elementIndex: number, optionIndex: number, value: string) => {
    const newElements = [...customFormElements];
    if (newElements[elementIndex].fieldType === 'dropdown' && newElements[elementIndex].fieldOptions) {
      newElements[elementIndex].fieldOptions!.values[optionIndex].option = value;
      setCustomFormElements(newElements);
    }
  };

  const removeCustomFormDropdownOption = (elementIndex: number, optionIndex: number) => {
    const newElements = [...customFormElements];
    if (newElements[elementIndex].fieldType === 'dropdown' && newElements[elementIndex].fieldOptions) {
      newElements[elementIndex].fieldOptions!.values = newElements[elementIndex].fieldOptions!.values.filter((_, i) => i !== optionIndex);
      setCustomFormElements(newElements);
    }
  };

  const renderCustomFormElementConfig = (element: FormField, index: number) => {
    return (
      <div key={index} className="border p-2 rounded relative bg-gray-100 mb-2">
        <button
          onClick={() => removeCustomFormElement(index)}
          className="absolute top-1 right-1 p-0.5 text-xs text-red-500 hover:text-red-700"
        >
          ×
        </button>
        <div className="mb-1">
          <label className="block text-xs font-medium mb-0.5">Element Type</label>
          <select
            value={element.fieldType}
            onChange={(e) => updateCustomFormElement(index, 'fieldType', e.target.value as FormField['fieldType'])}
            className="w-full p-1 text-xs border rounded"
            title="Type of form element"
          >
            <option value="text">Text</option>
            <option value="textarea">Textarea</option>
            <option value="email">Email</option>
            <option value="number">Number</option>
            <option value="password">Password</option>
            <option value="date">Date</option>
            <option value="dropdown">Dropdown List</option>
            <option value="file">File</option>
            <option value="customHtml">Custom HTML</option>
            <option value="hiddenField">Hidden Field</option>
          </select>
        </div>
        {element.fieldType !== 'customHtml' && element.fieldType !== 'hiddenField' && (
          <div className="mb-1">
            <label className="block text-xs font-medium mb-0.5">Field Label</label>
            <input
              type="text"
              value={element.fieldLabel}
              onChange={(e) => updateCustomFormElement(index, 'fieldLabel', e.target.value)}
              placeholder="e.g., Your Name"
              className="w-full p-1 text-xs border rounded"
            />
          </div>
        )}
        {element.fieldType === 'text' || element.fieldType === 'email' || element.fieldType === 'number' || element.fieldType === 'password' || element.fieldType === 'textarea' ? (
          <div className="mb-1">
            <label className="block text-xs font-medium mb-0.5">Placeholder</label>
            <input
              type="text"
              value={element.placeholder || ''}
              onChange={(e) => updateCustomFormElement(index, 'placeholder', e.target.value)}
              placeholder="e.g., Enter your text here"
              className="w-full p-1 text-xs border rounded"
            />
          </div>
        ) : null}
        {element.fieldType === 'date' && (
          <div className="mb-1">
            <label className="block text-xs font-medium mb-0.5">Format Date (e.g., mm/dd/yyyy)</label>
            <input
              type="text"
              value={element.formatDate || ''}
              onChange={(e) => updateCustomFormElement(index, 'formatDate', e.target.value)}
              placeholder="mm/dd/yyyy"
              className="w-full p-1 text-xs border rounded"
            />
          </div>
        )}
        {element.fieldType === 'dropdown' && (
          <div className="mb-1 space-y-1">
            <label className="block text-xs font-medium mb-0.5">Dropdown Options</label>
            {element.fieldOptions?.values.map((option, optIndex) => (
              <div key={optIndex} className="flex items-center space-x-1">
                <input
                  type="text"
                  value={option.option}
                  onChange={(e) => updateCustomFormDropdownOption(index, optIndex, e.target.value)}
                  placeholder={`Option ${optIndex + 1}`}
                  className="flex-1 p-1 text-xs border rounded"
                />
                <button
                  onClick={() => removeCustomFormDropdownOption(index, optIndex)}
                  className="p-0.5 text-xs text-red-500 hover:text-red-700"
                >
                  ×
                </button>
              </div>
            ))}
            <button
              onClick={() => addCustomFormDropdownOption(index)}
              className="w-full p-1 border border-dashed text-xs rounded hover:bg-gray-200"
            >
              + Add Option
            </button>
            <div className="flex items-center mt-1">
              <input
                type="checkbox"
                checked={element.multipleChoice || false}
                onChange={(e) => updateCustomFormElement(index, 'multipleChoice', e.target.checked)}
                className="mr-2"
                title="Whether multiple options can be selected"
              />
              <label className="text-xs font-medium">Allow Multiple Choice</label>
            </div>
          </div>
        )}
        {element.fieldType === 'file' && (
          <div className="mb-1 space-y-1">
            <div className="flex items-center">
              <input
                type="checkbox"
                checked={element.multipleFiles || false}
                onChange={(e) => updateCustomFormElement(index, 'multipleFiles', e.target.checked)}
                className="mr-2"
                title="Whether multiple files can be uploaded"
              />
              <label className="text-xs font-medium">Allow Multiple Files</label>
            </div>
            <div>
              <label className="block text-xs font-medium mb-0.5">Accepted File Types (comma-separated)</label>
              <input
                type="text"
                value={element.acceptFileTypes || ''}
                onChange={(e) => updateCustomFormElement(index, 'acceptFileTypes', e.target.value)}
                placeholder=".jpg, .png, .pdf"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
          </div>
        )}
        {element.fieldType === 'customHtml' && (
          <div className="mb-1 space-y-1">
            <div>
              <label className="block text-xs font-medium mb-0.5">HTML Content</label>
              <textarea
                value={element.htmlContent || ''}
                onChange={(e) => updateCustomFormElement(index, 'htmlContent', e.target.value)}
                rows={5}
                placeholder="<div>Custom HTML here</div>"
                className="w-full p-1 text-xs border rounded font-mono resize-y"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-0.5">Element Name (optional, to include in output)</label>
              <input
                type="text"
                value={element.elementName || ''}
                onChange={(e) => updateCustomFormElement(index, 'elementName', e.target.value)}
                placeholder="e.g., myHtmlSection"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
          </div>
        )}
        {element.fieldType === 'hiddenField' && (
          <div className="mb-1 space-y-1">
            <div>
              <label className="block text-xs font-medium mb-0.5">Field Name</label>
              <input
                type="text"
                value={element.fieldLabel}
                onChange={(e) => updateCustomFormElement(index, 'fieldLabel', e.target.value)}
                placeholder="e.g., userId"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-0.5">Field Value (optional default)</label>
              <input
                type="text"
                value={element.fieldValue || ''}
                onChange={(e) => updateCustomFormElement(index, 'fieldValue', e.target.value)}
                placeholder="e.g., default_user_id"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
          </div>
        )}
        {element.fieldType !== 'customHtml' && element.fieldType !== 'hiddenField' && (
          <div className="flex items-center mt-1">
            <input
              type="checkbox"
              checked={element.requiredField || false}
              onChange={(e) => updateCustomFormElement(index, 'requiredField', e.target.checked)}
              className="mr-2"
              title='Whether the field is required to submit the form'
            />
            <label className="text-xs font-medium">Required Field</label>
          </div>
        )}
      </div>
    );
  };
  // --- End of Custom Form helper functions ---

  /**
   * Saves the current configuration of the Send Email node.
   */
  const saveConfig = () => {
    let config: NodeData['config'] = {
      credential,
      operation,
      fromEmail,
      toEmail,
      subject,
      appendAttribution,
      attachments,
      ccEmail,
      bccEmail,
      ignoreSslIssues,
      replyTo,
    };

    if (operation === 'send') {
      config = { ...config, emailFormat };
    } else { // 'sendAndWaitForResponse'
      config = { ...config, responseType, limitWaitTime };

      if (limitWaitTime) {
        config = { ...config, waitTimeValue, waitTimeUnit };
        if (waitTimeUnit === 'specificTime') {
          config = { ...config, specificWaitTime };
        }
      }

      switch (responseType) {
        case 'approval':
          config = { ...config, typeOfApproval, approveButtonLabel, declineButtonLabel, approveButtonStyle, declineButtonStyle };
          break;
        case 'freeText':
          config = { ...config, messageButtonLabel, responseFormTitle, responseFormDescription, responseFormButtonLabel };
          break;
        case 'customForm':
          config = { ...config, messageButtonLabel, responseFormTitle, responseFormDescription, responseFormButtonLabel, customFormElements };
          break;
      }
    }

    data.config = config;
    setNodes(nodes =>
      nodes.map(node =>
        node.id === id ? { ...node, data: { ...node.data } } : node
      )
    );
  };

  /**
   * Renders fields specific to the 'Send and Wait for Response' operation based on response type.
   */
  const renderResponseWaitFields = () => {
    if (operation !== 'sendAndWaitForResponse') return null;

    return (
      <div className="border p-3 rounded-md bg-yellow-50">
        <h4 className="text-sm font-semibold mb-2">Wait for Response Settings</h4>
        <div>
          <label htmlFor={`responseType-${id}`} className="block text-xs font-medium mb-1">Response Type</label>
          <select
            id={`responseType-${id}`}
            value={responseType}
            onChange={(e) => setResponseType(e.target.value)}
            className="w-full p-1 text-xs border rounded"
          >
            <option value="approval">Approval</option>
            <option value="freeText">Free Text</option>
            <option value="customForm">Custom Form</option>
          </select>
        </div>

        {responseType === 'approval' && (
          <div className="mt-3 space-y-2">
            <div>
              <label htmlFor={`typeOfApproval-${id}`} className="block text-xs font-medium mb-1">Type of Approval</label>
              <select
                id={`typeOfApproval-${id}`}
                value={typeOfApproval}
                onChange={(e) => setTypeOfApproval(e.target.value)}
                className="w-full p-1 text-xs border rounded"
              >
                <option value="approveOnly">Approve Only</option>
                <option value="approveAndDisapprove">Approve and Disapprove</option>
              </select>
            </div>
            <div>
              <label htmlFor={`approveButtonLabel-${id}`} className="block text-xs font-medium mb-1">Approve Button Label</label>
              <input
                id={`approveButtonLabel-${id}`}
                type="text"
                value={approveButtonLabel}
                onChange={(e) => setApproveButtonLabel(e.target.value)}
                placeholder="Approve"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div>
              <label htmlFor={`approveButtonStyle-${id}`} className="block text-xs font-medium mb-1">Approve Button Style</label>
              <select
                id={`approveButtonStyle-${id}`}
                value={approveButtonStyle}
                onChange={(e) => setApproveButtonStyle(e.target.value)}
                className="w-full p-1 text-xs border rounded"
              >
                <option value="primary">Primary</option>
                <option value="secondary">Secondary</option>
              </select>
            </div>
            {typeOfApproval === 'approveAndDisapprove' && (
              <>
                <div>
                  <label htmlFor={`declineButtonLabel-${id}`} className="block text-xs font-medium mb-1">Decline Button Label</label>
                  <input
                    id={`declineButtonLabel-${id}`}
                    type="text"
                    value={declineButtonLabel}
                    onChange={(e) => setDeclineButtonLabel(e.target.value)}
                    placeholder="Decline"
                    className="w-full p-1 text-xs border rounded"
                  />
                </div>
                <div>
                  <label htmlFor={`declineButtonStyle-${id}`} className="block text-xs font-medium mb-1">Decline Button Style</label>
                  <select
                    id={`declineButtonStyle-${id}`}
                    value={declineButtonStyle}
                    onChange={(e) => setDeclineButtonStyle(e.target.value)}
                    className="w-full p-1 text-xs border rounded"
                  >
                    <option value="primary">Primary</option>
                    <option value="secondary">Secondary</option>
                  </select>
                </div>
              </>
            )}
          </div>
        )}

        {(responseType === 'freeText' || responseType === 'customForm') && (
          <div className="mt-3 space-y-2">
            <div>
              <label htmlFor={`messageButtonLabel-${id}`} className="block text-xs font-medium mb-1">Message Button Label</label>
              <input
                id={`messageButtonLabel-${id}`}
                type="text"
                value={messageButtonLabel}
                onChange={(e) => setMessageButtonLabel(e.target.value)}
                placeholder="Respond"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div>
              <label htmlFor={`responseFormTitle-${id}`} className="block text-xs font-medium mb-1">Response Form Title</label>
              <input
                id={`responseFormTitle-${id}`}
                type="text"
                value={responseFormTitle}
                onChange={(e) => setResponseFormTitle(e.target.value)}
                placeholder="Your Response"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div>
              <label htmlFor={`responseFormDescription-${id}`} className="block text-xs font-medium mb-1">Response Form Description</label>
              <textarea
                id={`responseFormDescription-${id}`}
                value={responseFormDescription}
                onChange={(e) => setResponseFormDescription(e.target.value)}
                rows={3}
                placeholder="Please provide your feedback here."
                className="w-full p-1 text-xs border rounded resize-y"
              />
            </div>
            <div>
              <label htmlFor={`responseFormButtonLabel-${id}`} className="block text-xs font-medium mb-1">Response Form Button Label</label>
              <input
                id={`responseFormButtonLabel-${id}`}
                type="text"
                value={responseFormButtonLabel}
                onChange={(e) => setResponseFormButtonLabel(e.target.value)}
                placeholder="Submit"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
          </div>
        )}

        {responseType === 'customForm' && (
          <div className="mt-3 border-t pt-3">
            <h5 className="text-xs font-medium mb-2">Custom Form Elements</h5>
            {customFormElements.map((element, index) => renderCustomFormElementConfig(element, index))}
            <div className="grid grid-cols-2 gap-2 mt-3">
              <button onClick={() => addCustomFormElement('text')} className="p-1 border border-dashed text-xs rounded hover:bg-gray-200">+ Text</button>
              <button onClick={() => addCustomFormElement('textarea')} className="p-1 border border-dashed text-xs rounded hover:bg-gray-200">+ Textarea</button>
              <button onClick={() => addCustomFormElement('email')} className="p-1 border border-dashed text-xs rounded hover:bg-gray-200">+ Email</button>
              <button onClick={() => addCustomFormElement('number')} className="p-1 border border-dashed text-xs rounded hover:bg-gray-200">+ Number</button>
              <button onClick={() => addCustomFormElement('password')} className="p-1 border border-dashed text-xs rounded hover:bg-gray-200">+ Password</button>
              <button onClick={() => addCustomFormElement('date')} className="p-1 border border-dashed text-xs rounded hover:bg-gray-200">+ Date</button>
              <button onClick={() => addCustomFormElement('dropdown')} className="p-1 border border-dashed text-xs rounded hover:bg-gray-200">+ Dropdown</button>
              <button onClick={() => addCustomFormElement('file')} className="p-1 border border-dashed text-xs rounded hover:bg-gray-200">+ File</button>
              <button onClick={() => addCustomFormElement('customHtml')} className="p-1 border border-dashed text-xs rounded hover:bg-gray-200">+ Custom HTML</button>
              <button onClick={() => addCustomFormElement('hiddenField')} className="p-1 border border-dashed text-xs rounded hover:bg-gray-200">+ Hidden Field</button>
            </div>
          </div>
        )}

        <div className="flex items-center mt-4">
          <input
            id={`limitWaitTime-${id}`}
            type="checkbox"
            checked={limitWaitTime}
            onChange={(e) => setLimitWaitTime(e.target.checked)}
            className="mr-2"
          />
          <label htmlFor={`limitWaitTime-${id}`} className="text-xs font-medium">Limit Wait Time</label>
        </div>
        {limitWaitTime && (
          <div className="ml-4 mt-2 space-y-2">
            <div>
              <label htmlFor={`waitTimeUnit-${id}`} className="block text-xs font-medium mb-1">Wait Time Unit</label>
              <select
                id={`waitTimeUnit-${id}`}
                value={waitTimeUnit}
                onChange={(e) => setWaitTimeUnit(e.target.value)}
                className="w-full p-1 text-xs border rounded"
              >
                <option value="minutes">Minutes</option>
                <option value="hours">Hours</option>
                <option value="days">Days</option>
                <option value="specificTime">Specific Time (Daily)</option>
              </select>
            </div>
            {waitTimeUnit !== 'specificTime' ? (
              <div>
                <label htmlFor={`waitTimeValue-${id}`} className="block text-xs font-medium mb-1">Value</label>
                <input
                  id={`waitTimeValue-${id}`}
                  type="number"
                  value={waitTimeValue}
                  onChange={(e) => setWaitTimeValue(parseInt(e.target.value) || 1)}
                  min="1"
                  className="w-full p-1 text-xs border rounded"
                />
              </div>
            ) : (
              <div>
                <label htmlFor={`specificWaitTime-${id}`} className="block text-xs font-medium mb-1">Specific Time (HH:mm)</label>
                <input
                  id={`specificWaitTime-${id}`}
                  type="time"
                  value={specificWaitTime}
                  onChange={(e) => setSpecificWaitTime(e.target.value)}
                  className="w-full p-1 text-xs border rounded"
                />
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  /**
   * Defines the content of the configuration panel for the Send Email node.
   */
  const configPanel = (
    <div className="space-y-4">
      {/* Credential */}
      <div className="border p-3 rounded-md">
        <h4 className="text-sm font-semibold mb-2">Credential</h4>
        <div>
          <label htmlFor={`credential-${id}`} className="block text-xs font-medium mb-1">Credential to connect with</label>
          <select
            id={`credential-${id}`}
            value={credential}
            onChange={(e) => setCredential(e.target.value)}
            className="w-full p-1 text-xs border rounded"
          >
            <option value="">-- Select SMTP Credential --</option>
            {/* In a real app, this would be populated dynamically */}
            <option value="mySmtpAccount">My SMTP Account</option>
          </select>
        </div>
      </div>

      {/* Operation */}
      <div className="border p-3 rounded-md">
        <h4 className="text-sm font-semibold mb-2">Operation</h4>
        <div>
          <label htmlFor={`operation-${id}`} className="block text-xs font-medium mb-1">Operation</label>
          <select
            id={`operation-${id}`}
            value={operation}
            onChange={(e) => setOperation(e.target.value)}
            className="w-full p-1 text-xs border rounded"
          >
            <option value="send">Send</option>
            <option value="sendAndWaitForResponse">Send and Wait for Response</option>
          </select>
        </div>
      </div>

      {/* Email Details */}
      <div className="border p-3 rounded-md">
        <h4 className="text-sm font-semibold mb-2">Email Details</h4>
        <div>
          <label htmlFor={`fromEmail-${id}`} className="block text-xs font-medium mb-1">From Email</label>
          <input
            id={`fromEmail-${id}`}
            type="email"
            value={fromEmail}
            onChange={(e) => setFromEmail(e.target.value)}
            placeholder="sender@example.com or Name <email@example.com>"
            className="w-full p-1 text-xs border rounded"
          />
        </div>
        <div className="mt-3">
          <label htmlFor={`toEmail-${id}`} className="block text-xs font-medium mb-1">To Email</label>
          <input
            id={`toEmail-${id}`}
            type="text"
            value={toEmail}
            onChange={(e) => setToEmail(e.target.value)}
            placeholder="recipient@example.com, other@example.com"
            className="w-full p-1 text-xs border rounded"
          />
        </div>
        <div className="mt-3">
          <label htmlFor={`subject-${id}`} className="block text-xs font-medium mb-1">Subject</label>
          <input
            id={`subject-${id}`}
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Email Subject"
            className="w-full p-1 text-xs border rounded"
          />
        </div>
        {operation === 'send' && (
          <div className="mt-3">
            <label htmlFor={`emailFormat-${id}`} className="block text-xs font-medium mb-1">Email Format</label>
            <select
              id={`emailFormat-${id}`}
              value={emailFormat}
              onChange={(e) => setEmailFormat(e.target.value)}
              className="w-full p-1 text-xs border rounded"
            >
              <option value="text">Text</option>
              <option value="html">HTML</option>
              <option value="both">Both</option>
            </select>
          </div>
        )}
      </div>

      {/* Node Options */}
      <div className="border p-3 rounded-md">
        <h4 className="text-sm font-semibold mb-2">Node Options</h4>
        <div className="flex items-center mb-2">
          <input
            id={`appendAttribution-${id}`}
            type="checkbox"
            checked={appendAttribution}
            onChange={(e) => setAppendAttribution(e.target.checked)}
            className="mr-2"
          />
          <label htmlFor={`appendAttribution-${id}`} className="text-xs font-medium">Append naturalflow Attribution</label>
        </div>
        <div className="mt-3">
          <label htmlFor={`attachments-${id}`} className="block text-xs font-medium mb-1">Attachments (Binary Properties)</label>
          <input
            id={`attachments-${id}`}
            type="text"
            value={attachments}
            onChange={(e) => setAttachments(e.target.value)}
            placeholder="e.g., 'file1, file2'"
            className="w-full p-1 text-xs border rounded"
          />
          <p className="text-xs text-gray-500 mt-1">Comma-separated names of binary properties containing file data.</p>
        </div>
        <div className="mt-3">
          <label htmlFor={`ccEmail-${id}`} className="block text-xs font-medium mb-1">CC Email</label>
          <input
            id={`ccEmail-${id}`}
            type="text"
            value={ccEmail}
            onChange={(e) => setCcEmail(e.target.value)}
            placeholder="cc@example.com"
            className="w-full p-1 text-xs border rounded"
          />
        </div>
        <div className="mt-3">
          <label htmlFor={`bccEmail-${id}`} className="block text-xs font-medium mb-1">BCC Email</label>
          <input
            id={`bccEmail-${id}`}
            type="text"
            value={bccEmail}
            onChange={(e) => setBccEmail(e.target.value)}
            placeholder="bcc@example.com"
            className="w-full p-1 text-xs border rounded"
          />
        </div>
        <div className="flex items-center mt-3">
          <input
            id={`ignoreSslIssues-${id}`}
            type="checkbox"
            checked={ignoreSslIssues}
            onChange={(e) => setIgnoreSslIssues(e.target.checked)}
            className="mr-2"
          />
          <label htmlFor={`ignoreSslIssues-${id}`} className="text-xs font-medium">Ignore SSL Issues</label>
        </div>
        <div className="mt-3">
          <label htmlFor={`replyTo-${id}`} className="block text-xs font-medium mb-1">Reply To</label>
          <input
            id={`replyTo-${id}`}
            type="email"
            value={replyTo}
            onChange={(e) => setReplyTo(e.target.value)}
            placeholder="replyto@example.com"
            className="w-full p-1 text-xs border rounded"
          />
        </div>
      </div>

      {renderResponseWaitFields()}

      <button
        className="w-full p-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600"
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
      color="blue" // Distinct color for email sending
      nodeType="Send Email"
      icon={<Mail />}
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}
