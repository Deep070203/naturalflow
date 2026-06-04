import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

// Reusing and extending the FormField interface from FormNode for consistency
interface FormField {
  fieldLabel: string;
  fieldType: 'customHtml' | 'date' | 'dropdown' | 'email' | 'file' | 'hiddenField' | 'number' | 'password' | 'text' | 'textarea';
  placeholder?: string;
  requiredField?: boolean;
  // Date specific
  formatDate?: string;
  // Dropdown specific
  fieldOptions?: { values: { option: string }[] };
  multipleChoice?: boolean; // Renamed from multiselect for consistency with guide
  // File specific
  multipleFiles?: boolean;
  acceptFileTypes?: string; // e.g., ".jpg, .png"
  // Custom HTML specific
  htmlContent?: string;
  elementName?: string; // For Custom HTML to include in output
  // Hidden Field specific
  fieldValue?: string;
}

/**
 * FormTriggerNode component.
 * This node acts as a trigger, initiating a workflow when a user submits a form.
 * It generates the form web page and handles input data.
 */
export function FormTriggerNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();

  // Authentication states
  const [authenticationType, setAuthenticationType] = useState(data.config?.authenticationType || 'none');
  const [username, setUsername] = useState(data.config?.username || '');
  const [password, setPassword] = useState(data.config?.password || '');

  // Form URL states (display only, not configurable directly here)
  const [testUrl, setTestUrl] = useState(data.config?.testUrl || 'https://your-app.naturalflow.cloud/form/test-form-url');
  const [productionUrl, setProductionUrl] = useState(data.config?.productionUrl || 'https://your-app.naturalflow.cloud/form/production-form-url');
  const [currentUrlDisplay, setCurrentUrlDisplay] = useState('test'); // 'test' or 'production'

  // Form details
  const [formPath, setFormPath] = useState(data.config?.formPath || '');
  const [formTitle, setFormTitle] = useState(data.config?.formTitle || 'New Workflow Form');
  const [formDescription, setFormDescription] = useState(data.config?.formDescription || 'Please fill out this form.');

  // Form Elements (fields)
  const [formElements, setFormElements] = useState<FormField[]>(data.config?.formElements || []);

  // Respond When
  const [respondWhen, setRespondWhen] = useState(data.config?.respondWhen || 'formIsSubmitted'); // 'formIsSubmitted', 'workflowFinishes'

  // Node Options
  const [appendAttribution, setAppendAttribution] = useState(data.config?.appendAttribution ?? true);
  const [formResponse, setFormResponse] = useState(data.config?.formResponse || 'formSubmittedText'); // 'formSubmittedText', 'redirectUrl'
  const [completionText, setCompletionText] = useState(data.config?.completionText || 'Thank you for your submission!');
  const [redirectUrl, setRedirectUrl] = useState(data.config?.redirectUrl || '');
  const [ignoreBots, setIgnoreBots] = useState(data.config?.ignoreBots ?? false);
  const [useWorkflowTimezone, setUseWorkflowTimezone] = useState(data.config?.useWorkflowTimezone ?? false);

  /**
   * Adds a new form element for manual definition.
   */
  const addFormElement = (type: FormField['fieldType']) => {
    let newElement: FormField = { fieldLabel: '', fieldType: type };
    if (type === 'dropdown') {
      newElement.fieldOptions = { values: [{ option: 'Option 1' }] };
    } else if (type === 'file') {
      newElement.acceptFileTypes = '.pdf, .jpg, .png';
    } else if (type === 'customHtml') {
      newElement.htmlContent = '<p>Your custom HTML here.</p>';
      newElement.fieldLabel = 'Custom HTML'; // Default label for Custom HTML
    } else if (type === 'hiddenField') {
      newElement.fieldValue = '';
      newElement.fieldLabel = 'hiddenField'; // Default label for Hidden Field
    }
    setFormElements([...formElements, newElement]);
  };

  /**
   * Updates a specific form element property.
   */
  const updateFormElement = (index: number, key: keyof FormField, value: any) => {
    const newFormElements = [...formElements];
    (newFormElements[index] as any)[key] = value;
    setFormElements(newFormElements);
  };

  /**
   * Removes a form element.
   */
  const removeFormElement = (index: number) => {
    const newFormElements = formElements.filter((_, i) => i !== index);
    setFormElements(newFormElements);
  };

  /**
   * Adds a dropdown option for a specific dropdown element.
   */
  const addDropdownOption = (elementIndex: number) => {
    const newFormElements = [...formElements];
    if (newFormElements[elementIndex].fieldType === 'dropdown' && newFormElements[elementIndex].fieldOptions) {
      newFormElements[elementIndex].fieldOptions?.values.push({ option: '' });
      setFormElements(newFormElements);
    }
  };

  /**
   * Updates a dropdown option for a specific dropdown element.
   */
  const updateDropdownOption = (elementIndex: number, optionIndex: number, value: string) => {
    const newFormElements = [...formElements];
    if (newFormElements[elementIndex].fieldType === 'dropdown' && newFormElements[elementIndex].fieldOptions) {
      newFormElements[elementIndex].fieldOptions!.values[optionIndex].option = value;
      setFormElements(newFormElements);
    }
  };

  /**
   * Removes a dropdown option for a specific dropdown element.
   */
  const removeDropdownOption = (elementIndex: number, optionIndex: number) => {
    const newFormElements = [...formElements];
    if (newFormElements[elementIndex].fieldType === 'dropdown' && newFormElements[elementIndex].fieldOptions) {
      newFormElements[elementIndex].fieldOptions!.values = newFormElements[elementIndex].fieldOptions!.values.filter((_, i) => i !== optionIndex);
      setFormElements(newFormElements);
    }
  };

  /**
   * Saves the current configuration of the Form Trigger node.
   */
  const saveConfig = () => {
    const config: NodeData['config'] = {
      authenticationType,
      formPath,
      formTitle,
      formDescription,
      formElements,
      respondWhen,
      appendAttribution,
      formResponse,
      ignoreBots,
      useWorkflowTimezone,
      // Store URLs for display purposes, though they are backend-generated
      testUrl,
      productionUrl,
    };

    if (authenticationType === 'basicAuth') {
      config.username = username;
      config.password = password;
    }

    if (formResponse === 'formSubmittedText') {
      config.completionText = completionText;
    } else if (formResponse === 'redirectUrl') {
      config.redirectUrl = redirectUrl;
    }

    data.config = config;
    setNodes(nodes =>
      nodes.map(node =>
        node.id === id ? { ...node, data: { ...node.data } } : node
      )
    );
  };

  /**
   * Renders the configuration fields for a single form element based on its type.
   */
  const renderFormElementConfig = (element: FormField, index: number) => {
    return (
      <div key={index} className="border p-2 rounded relative bg-gray-50 mb-2">
        <button
          onClick={() => removeFormElement(index)}
          className="absolute top-1 right-1 p-0.5 text-xs text-red-500 hover:text-red-700"
        >
          ×
        </button>
        <div className="mb-1">
          <label className="block text-xs font-medium mb-0.5">Element Type</label>
          <select
            value={element.fieldType}
            onChange={(e) => updateFormElement(index, 'fieldType', e.target.value as FormField['fieldType'])}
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
              onChange={(e) => updateFormElement(index, 'fieldLabel', e.target.value)}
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
              onChange={(e) => updateFormElement(index, 'placeholder', e.target.value)}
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
              onChange={(e) => updateFormElement(index, 'formatDate', e.target.value)}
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
                  onChange={(e) => updateDropdownOption(index, optIndex, e.target.value)}
                  placeholder={`Option ${optIndex + 1}`}
                  className="flex-1 p-1 text-xs border rounded"
                />
                <button
                  onClick={() => removeDropdownOption(index, optIndex)}
                  className="p-0.5 text-xs text-red-500 hover:text-red-700"
                >
                  ×
                </button>
              </div>
            ))}
            <button
              onClick={() => addDropdownOption(index)}
              className="w-full p-1 border border-dashed text-xs rounded hover:bg-gray-100"
            >
              + Add Option
            </button>
            <div className="flex items-center mt-1">
              <input
                type="checkbox"
                checked={element.multipleChoice || false}
                onChange={(e) => updateFormElement(index, 'multipleChoice', e.target.checked)}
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
                onChange={(e) => updateFormElement(index, 'multipleFiles', e.target.checked)}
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
                onChange={(e) => updateFormElement(index, 'acceptFileTypes', e.target.value)}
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
                onChange={(e) => updateFormElement(index, 'htmlContent', e.target.value)}
                rows={5}
                placeholder="<div>Custom HTML here</div>"
                className="w-full p-1 text-xs border rounded font-mono resize-y"
              />
              <p className="text-xs text-gray-500 mt-1">
                Does not support &lt;script&gt;, &lt;style&gt;, or &lt;input&gt; elements.
              </p>
            </div>
            <div>
              <label className="block text-xs font-medium mb-0.5">Element Name (optional, to include in output)</label>
              <input
                type="text"
                value={element.elementName || ''}
                onChange={(e) => updateFormElement(index, 'elementName', e.target.value)}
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
                value={element.fieldLabel} // Using fieldLabel for hidden field name
                onChange={(e) => updateFormElement(index, 'fieldLabel', e.target.value)}
                placeholder="e.g., userId"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-0.5">Field Value (optional default)</label>
              <input
                type="text"
                value={element.fieldValue || ''}
                onChange={(e) => updateFormElement(index, 'fieldValue', e.target.value)}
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
              onChange={(e) => updateFormElement(index, 'requiredField', e.target.checked)}
              className="mr-2"
              title="Whether the field is required to submit the form"
            />
            <label className="text-xs font-medium">Required Field</label>
          </div>
        )}
      </div>
    );
  };

  /**
   * Defines the content of the configuration panel for the Form Trigger node.
   */
  const configPanel = (
    <div className="space-y-4">
      {/* Form URLs Display */}
      <div className="border p-3 rounded-md bg-blue-50">
        <h4 className="text-sm font-semibold mb-2">Form URLs</h4>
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
          {currentUrlDisplay === 'test' ? 'Use for building and debugging. Data visible in editor.' : 'Use for live forms. Workflow must be active. Data not visible in editor.'}
        </p>
      </div>

      {/* Authentication */}
      <div className="border p-3 rounded-md">
        <h4 className="text-sm font-semibold mb-2">Authentication</h4>
        <div>
          <label htmlFor={`authenticationType-${id}`} className="block text-xs font-medium mb-1">Authentication</label>
          <select
            id={`authenticationType-${id}`}
            value={authenticationType}
            onChange={(e) => setAuthenticationType(e.target.value)}
            className="w-full p-1 text-xs border rounded"
          >
            <option value="none">None</option>
            <option value="basicAuth">Basic Auth</option>
          </select>
        </div>
        {authenticationType === 'basicAuth' && (
          <div className="mt-3 space-y-2">
            <div>
              <label htmlFor={`username-${id}`} className="block text-xs font-medium mb-1">Username</label>
              <input
                id={`username-${id}`}
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div>
              <label htmlFor={`password-${id}`} className="block text-xs font-medium mb-1">Password</label>
              <input
                id={`password-${id}`}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
          </div>
        )}
      </div>

      {/* Form Details */}
      <div className="border p-3 rounded-md">
        <h4 className="text-sm font-semibold mb-2">Form Details</h4>
        <div>
          <label htmlFor={`formPath-${id}`} className="block text-xs font-medium mb-1">Form Path (Custom Slug)</label>
          <input
            id={`formPath-${id}`}
            type="text"
            value={formPath}
            onChange={(e) => setFormPath(e.target.value)}
            placeholder="e.g., my-custom-form"
            className="w-full p-1 text-xs border rounded"
          />
          <p className="text-xs text-gray-500 mt-1">Will be part of the form URL: `.../form/{slug}`</p>
        </div>
        <div className="mt-3">
          <label htmlFor={`formTitle-${id}`} className="block text-xs font-medium mb-1">Form Title</label>
          <input
            id={`formTitle-${id}`}
            type="text"
            value={formTitle}
            onChange={(e) => setFormTitle(e.target.value)}
            placeholder="e.g., Contact Us"
            className="w-full p-1 text-xs border rounded"
          />
        </div>
        <div className="mt-3">
          <label htmlFor={`formDescription-${id}`} className="block text-xs font-medium mb-1">Form Description</label>
          <textarea
            id={`formDescription-${id}`}
            value={formDescription}
            onChange={(e) => setFormDescription(e.target.value)}
            rows={3}
            placeholder="e.g., Please provide your details below."
            className="w-full p-1 text-xs border rounded resize-y"
          />
          <p className="text-xs text-gray-500 mt-1">Supports HTML. Displays as subtitle.</p>
        </div>
      </div>

      {/* Form Elements */}
      <div className="border p-3 rounded-md">
        <h4 className="text-sm font-semibold mb-2">Form Elements</h4>
        {formElements.map((element, index) => renderFormElementConfig(element, index))}
        <div className="grid grid-cols-2 gap-2 mt-3">
          <button onClick={() => addFormElement('text')} className="p-1 border border-dashed text-xs rounded hover:bg-gray-100">+ Text Input</button>
          <button onClick={() => addFormElement('textarea')} className="p-1 border border-dashed text-xs rounded hover:bg-gray-100">+ Textarea</button>
          <button onClick={() => addFormElement('email')} className="p-1 border border-dashed text-xs rounded hover:bg-gray-100">+ Email</button>
          <button onClick={() => addFormElement('number')} className="p-1 border border-dashed text-xs rounded hover:bg-gray-100">+ Number</button>
          <button onClick={() => addFormElement('password')} className="p-1 border border-dashed text-xs rounded hover:bg-gray-100">+ Password</button>
          <button onClick={() => addFormElement('date')} className="p-1 border border-dashed text-xs rounded hover:bg-gray-100">+ Date</button>
          <button onClick={() => addFormElement('dropdown')} className="p-1 border border-dashed text-xs rounded hover:bg-gray-100">+ Dropdown List</button>
          <button onClick={() => addFormElement('file')} className="p-1 border border-dashed text-xs rounded hover:bg-gray-100">+ File Upload</button>
          <button onClick={() => addFormElement('customHtml')} className="p-1 border border-dashed text-xs rounded hover:bg-gray-100">+ Custom HTML</button>
          <button onClick={() => addFormElement('hiddenField')} className="p-1 border border-dashed text-xs rounded hover:bg-gray-100">+ Hidden Field</button>
        </div>
      </div>

      {/* Respond When */}
      <div className="border p-3 rounded-md">
        <h4 className="text-sm font-semibold mb-2">Respond When</h4>
        <div>
          <label htmlFor={`respondWhen-${id}`} className="block text-xs font-medium mb-1">Send Response</label>
          <select
            id={`respondWhen-${id}`}
            value={respondWhen}
            onChange={(e) => setRespondWhen(e.target.value)}
            className="w-full p-1 text-xs border rounded"
          >
            <option value="formIsSubmitted">Form Is Submitted (Immediately)</option>
            <option value="workflowFinishes">Workflow Finishes</option>
          </select>
          <p className="text-xs text-gray-500 mt-1">
            Choose when to send a response to the user after form submission.
          </p>
        </div>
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

        <h5 className="text-xs font-medium mt-3 mb-2">Form Response</h5>
        <div>
          <label htmlFor={`formResponse-${id}`} className="block text-xs font-medium mb-1">Response Type</label>
          <select
            id={`formResponse-${id}`}
            value={formResponse}
            onChange={(e) => setFormResponse(e.target.value)}
            className="w-full p-1 text-xs border rounded"
          >
            <option value="formSubmittedText">Form Submitted Text</option>
            <option value="redirectUrl">Redirect URL</option>
          </select>
        </div>
        {formResponse === 'formSubmittedText' ? (
          <div className="mt-2">
            <label htmlFor={`completionText-${id}`} className="block text-xs font-medium mb-1">Completion Text</label>
            <textarea
              id={`completionText-${id}`}
              value={completionText}
              onChange={(e) => setCompletionText(e.target.value)}
              rows={3}
              placeholder="e.g., Your form has been successfully submitted!"
              className="w-full p-1 text-xs border rounded resize-y"
            />
          </div>
        ) : (
          <div className="mt-2">
            <label htmlFor={`redirectUrl-${id}`} className="block text-xs font-medium mb-1">Redirect URL</label>
            <input
              id={`redirectUrl-${id}`}
              type="url"
              value={redirectUrl}
              onChange={(e) => setRedirectUrl(e.target.value)}
              placeholder="https://yourwebsite.com/thank-you-page"
              className="w-full p-1 text-xs border rounded"
            />
          </div>
        )}

        <div className="flex items-center mt-3">
          <input
            id={`ignoreBots-${id}`}
            type="checkbox"
            checked={ignoreBots}
            onChange={(e) => setIgnoreBots(e.target.checked)}
            className="mr-2"
          />
          <label htmlFor={`ignoreBots-${id}`} className="text-xs font-medium">Ignore Bots (e.g., link previewers)</label>
        </div>
        <div className="flex items-center mt-2">
          <input
            id={`useWorkflowTimezone-${id}`}
            type="checkbox"
            checked={useWorkflowTimezone}
            onChange={(e) => setUseWorkflowTimezone(e.target.checked)}
            className="mr-2"
          />
          <label htmlFor={`useWorkflowTimezone-${id}`} className="text-xs font-medium">Use Workflow Timezone (for submittedAt timestamp)</label>
        </div>
      </div>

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
      color="blue" // Distinct color for form trigger
      nodeType="Form Trigger"
      hasTargetHandle={false} // It's a trigger, no incoming connections
      hasSourceHandle={true}  // It initiates a flow
      configPanel={configPanel}
    />
  );
}
