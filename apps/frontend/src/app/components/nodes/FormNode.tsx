import React, { useState } from 'react';
import { BaseNode } from './BaseNode';
import { NodeData } from './NodeData';
import { useReactFlow } from 'reactflow';

// Define types for form fields for better type safety and clarity
interface FormField {
  fieldLabel: string;
  fieldType: 'date' | 'dropdown' | 'email' | 'file' | 'number' | 'password' | 'text' | 'textarea' | 'customHtml' | 'hiddenField';
  placeholder?: string;
  requiredField?: boolean;
  // Date specific
  formatDate?: string;
  // Dropdown specific
  fieldOptions?: { values: { option: string }[] };
  multiselect?: boolean;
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
 * FormNode component.
 * This node allows building multi-step user-facing forms with various field types,
 * custom HTML, hidden fields, and different submission ending behaviors.
 */
export function FormNode({ data, id }: { data: NodeData; id: string }) {
  const { setNodes } = useReactFlow();

  // Main configuration states
  const [defineFormMode, setDefineFormMode] = useState(data.config?.defineFormMode || 'manual'); // 'manual' or 'json'
  const [formFields, setFormFields] = useState<FormField[]>(data.config?.formFields || []); // For 'manual' mode
  const [formJson, setFormJson] = useState(data.config?.formJson || '[]'); // For 'json' mode

  const [pageType, setPageType] = useState(data.config?.pageType || 'formPage'); // 'formPage' or 'formEnding'

  // Form Ending specific states
  const [onFormSubmission, setOnFormSubmission] = useState(data.config?.onFormSubmission || 'showCompletionScreen'); // 'showCompletionScreen', 'redirectToUrl', 'showText'
  const [completionTitle, setCompletionTitle] = useState(data.config?.completionTitle || 'Form Submitted!');
  const [completionMessage, setCompletionMessage] = useState(data.config?.completionMessage || 'Your submission has been received.');
  const [completionPageTitle, setCompletionPageTitle] = useState(data.config?.completionPageTitle || 'Form Submitted');
  const [redirectUrl, setRedirectUrl] = useState(data.config?.redirectUrl || '');
  const [rawTextContent, setRawTextContent] = useState(data.config?.rawTextContent || '<h1>Thank You!</h1><p>Your form was submitted successfully.</p>');

  // Node Options
  const [formTitle, setFormTitle] = useState(data.config?.formTitle || 'My Workflow Form');
  const [formDescription, setFormDescription] = useState(data.config?.formDescription || 'Please fill out the form below.');
  const [buttonLabel, setButtonLabel] = useState(data.config?.buttonLabel || 'Submit');

  /**
   * Adds a new form field for manual definition.
   */
  const addFormField = (type: FormField['fieldType']) => {
    let newField: FormField = { fieldLabel: '', fieldType: type };
    if (type === 'dropdown') {
      newField.fieldOptions = { values: [{ option: 'Option 1' }] };
    } else if (type === 'file') {
      newField.acceptFileTypes = '.pdf, .jpg, .png';
    } else if (type === 'customHtml') {
      newField.htmlContent = '<p>Your custom HTML here.</p>';
    } else if (type === 'hiddenField') {
      newField.fieldValue = '';
    }
    setFormFields([...formFields, newField]);
  };

  /**
   * Updates a specific form field property.
   */
  const updateFormField = (index: number, key: keyof FormField, value: any) => {
    const newFormFields = [...formFields];
    (newFormFields[index] as any)[key] = value;
    setFormFields(newFormFields);
  };

  /**
   * Removes a form field.
   */
  const removeFormField = (index: number) => {
    const newFormFields = formFields.filter((_, i) => i !== index);
    setFormFields(newFormFields);
  };

  /**
   * Adds a dropdown option.
   */
  const addDropdownOption = (fieldIndex: number) => {
    const newFormFields = [...formFields];
    if (newFormFields[fieldIndex].fieldType === 'dropdown' && newFormFields[fieldIndex].fieldOptions) {
      newFormFields[fieldIndex].fieldOptions?.values.push({ option: '' });
      setFormFields(newFormFields);
    }
  };

  /**
   * Updates a dropdown option.
   */
  const updateDropdownOption = (fieldIndex: number, optionIndex: number, value: string) => {
    const newFormFields = [...formFields];
    if (newFormFields[fieldIndex].fieldType === 'dropdown' && newFormFields[fieldIndex].fieldOptions) {
      newFormFields[fieldIndex].fieldOptions!.values[optionIndex].option = value;
      setFormFields(newFormFields);
    }
  };

  /**
   * Removes a dropdown option.
   */
  const removeDropdownOption = (fieldIndex: number, optionIndex: number) => {
    const newFormFields = [...formFields];
    if (newFormFields[fieldIndex].fieldType === 'dropdown' && newFormFields[fieldIndex].fieldOptions) {
      newFormFields[fieldIndex].fieldOptions!.values = newFormFields[fieldIndex].fieldOptions!.values.filter((_, i) => i !== optionIndex);
      setFormFields(newFormFields);
    }
  };

  /**
   * Saves the current configuration of the Form node.
   */
  const saveConfig = () => {
    let config: NodeData['config'] = {
      defineFormMode,
      pageType,
      formTitle,
      formDescription,
      buttonLabel,
    };

    if (defineFormMode === 'manual') {
      config = { ...config, formFields };
    } else { // json
      config = { ...config, formJson };
    }

    if (pageType === 'formEnding') {
      config = { ...config, onFormSubmission };
      if (onFormSubmission === 'showCompletionScreen') {
        config = { ...config, completionTitle, completionMessage, completionPageTitle };
      } else if (onFormSubmission === 'redirectToUrl') {
        config = { ...config, redirectUrl };
      } else if (onFormSubmission === 'showText') {
        config = { ...config, rawTextContent };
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
   * Renders the form field configuration based on its type.
   */
  const renderFormFieldConfig = (field: FormField, index: number) => {
    return (
      <div key={index} className="border p-2 rounded relative bg-gray-50 mb-2">
        <button
          onClick={() => removeFormField(index)}
          className="absolute top-1 right-1 p-0.5 text-xs text-red-500 hover:text-red-700"
        >
          ×
        </button>
        <div className="mb-1">
          <label className="block text-xs font-medium mb-0.5">Field Type</label>
          <select
            value={field.fieldType}
            onChange={(e) => updateFormField(index, 'fieldType', e.target.value as FormField['fieldType'])}
            className="w-full p-1 text-xs border rounded"
            title="Type of form field"
          >
            <option value="text">Text</option>
            <option value="textarea">Textarea</option>
            <option value="email">Email</option>
            <option value="number">Number</option>
            <option value="password">Password</option>
            <option value="date">Date</option>
            <option value="dropdown">Dropdown</option>
            <option value="file">File</option>
            <option value="customHtml">Custom HTML</option>
            <option value="hiddenField">Hidden Field</option>
          </select>
        </div>

        {field.fieldType !== 'customHtml' && field.fieldType !== 'hiddenField' && (
          <div className="mb-1">
            <label className="block text-xs font-medium mb-0.5">Field Label</label>
            <input
              type="text"
              value={field.fieldLabel}
              onChange={(e) => updateFormField(index, 'fieldLabel', e.target.value)}
              placeholder="e.g., Your Name"
              className="w-full p-1 text-xs border rounded"
            />
          </div>
        )}

        {field.fieldType === 'text' || field.fieldType === 'email' || field.fieldType === 'number' || field.fieldType === 'password' || field.fieldType === 'textarea' ? (
          <div className="mb-1">
            <label className="block text-xs font-medium mb-0.5">Placeholder</label>
            <input
              type="text"
              value={field.placeholder || ''}
              onChange={(e) => updateFormField(index, 'placeholder', e.target.value)}
              placeholder="e.g., Enter your text here"
              className="w-full p-1 text-xs border rounded"
            />
          </div>
        ) : null}

        {field.fieldType === 'date' && (
          <div className="mb-1">
            <label className="block text-xs font-medium mb-0.5">Format Date (e.g., mm/dd/yyyy)</label>
            <input
              type="text"
              value={field.formatDate || ''}
              onChange={(e) => updateFormField(index, 'formatDate', e.target.value)}
              placeholder="mm/dd/yyyy"
              className="w-full p-1 text-xs border rounded"
            />
          </div>
        )}

        {field.fieldType === 'dropdown' && (
          <div className="mb-1 space-y-1">
            <label className="block text-xs font-medium mb-0.5">Dropdown Options</label>
            {field.fieldOptions?.values.map((option, optIndex) => (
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
                checked={field.multiselect || false}
                onChange={(e) => updateFormField(index, 'multiselect', e.target.checked)}
                className="mr-2"
                title="Whether multiple options can be selected"
              />
              <label className="text-xs font-medium">Allow Multiple Selection</label>
            </div>
          </div>
        )}

        {field.fieldType === 'file' && (
          <div className="mb-1 space-y-1">
            <div className="flex items-center">
              <input
                type="checkbox"
                checked={field.multipleFiles || false}
                onChange={(e) => updateFormField(index, 'multipleFiles', e.target.checked)}
                className="mr-2"
                title="Whether multiple files can be uploaded"
              />
              <label className="text-xs font-medium">Allow Multiple Files</label>
            </div>
            <div>
              <label className="block text-xs font-medium mb-0.5">Accepted File Types (comma-separated)</label>
              <input
                type="text"
                value={field.acceptFileTypes || ''}
                onChange={(e) => updateFormField(index, 'acceptFileTypes', e.target.value)}
                placeholder=".jpg, .png, .pdf"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
          </div>
        )}

        {field.fieldType === 'customHtml' && (
          <div className="mb-1 space-y-1">
            <div>
              <label className="block text-xs font-medium mb-0.5">HTML Content</label>
              <textarea
                value={field.htmlContent || ''}
                onChange={(e) => updateFormField(index, 'htmlContent', e.target.value)}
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
                value={field.elementName || ''}
                onChange={(e) => updateFormField(index, 'elementName', e.target.value)}
                placeholder="e.g., myHtmlSection"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
          </div>
        )}

        {field.fieldType === 'hiddenField' && (
          <div className="mb-1 space-y-1">
            <div>
              <label className="block text-xs font-medium mb-0.5">Field Name</label>
              <input
                type="text"
                value={field.fieldLabel} // Using fieldLabel for hidden field name
                onChange={(e) => updateFormField(index, 'fieldLabel', e.target.value)}
                placeholder="e.g., userId"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-0.5">Field Value (optional default)</label>
              <input
                type="text"
                value={field.fieldValue || ''}
                onChange={(e) => updateFormField(index, 'fieldValue', e.target.value)}
                placeholder="e.g., default_user_id"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
          </div>
        )}

        {field.fieldType !== 'customHtml' && field.fieldType !== 'hiddenField' && (
          <div className="flex items-center mt-1">
            <input
              type="checkbox"
              checked={field.requiredField || false}
              onChange={(e) => updateFormField(index, 'requiredField', e.target.checked)}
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
   * Defines the content of the configuration panel for the Form node.
   */
  const configPanel = (
    <div className="space-y-4">
      {/* Form Type (Page vs. Ending) */}
      <div className="border p-3 rounded-md">
        <h4 className="text-sm font-semibold mb-2">Form Type</h4>
        <div>
          <label htmlFor={`pageType-${id}`} className="block text-xs font-medium mb-1">Page Type</label>
          <select
            id={`pageType-${id}`}
            value={pageType}
            onChange={(e) => setPageType(e.target.value)}
            className="w-full p-1 text-xs border rounded"
          >
            <option value="formPage">Form Page</option>
            <option value="formEnding">Form Ending</option>
          </select>
        </div>
      </div>

      {/* Form Page Configuration */}
      {pageType === 'formPage' && (
        <>
          <div className="border p-3 rounded-md">
            <h4 className="text-sm font-semibold mb-2">Define Form Fields</h4>
            <div>
              <label htmlFor={`defineFormMode-${id}`} className="block text-xs font-medium mb-1">Define Form</label>
              <select
                id={`defineFormMode-${id}`}
                value={defineFormMode}
                onChange={(e) => setDefineFormMode(e.target.value)}
                className="w-full p-1 text-xs border rounded"
              >
                <option value="manual">Manual Mapping</option>
                <option value="json">Using JSON</option>
              </select>
            </div>

            {defineFormMode === 'manual' ? (
              <div className="mt-3">
                <h5 className="text-xs font-medium mb-2">Form Fields</h5>
                {formFields.map((field, index) => renderFormFieldConfig(field, index))}
                <div className="grid grid-cols-2 gap-2 mt-3">
                  <button onClick={() => addFormField('text')} className="p-1 border border-dashed text-xs rounded hover:bg-gray-100">+ Text</button>
                  <button onClick={() => addFormField('email')} className="p-1 border border-dashed text-xs rounded hover:bg-gray-100">+ Email</button>
                  <button onClick={() => addFormField('number')} className="p-1 border border-dashed text-xs rounded hover:bg-gray-100">+ Number</button>
                  <button onClick={() => addFormField('password')} className="p-1 border border-dashed text-xs rounded hover:bg-gray-100">+ Password</button>
                  <button onClick={() => addFormField('textarea')} className="p-1 border border-dashed text-xs rounded hover:bg-gray-100">+ Textarea</button>
                  <button onClick={() => addFormField('date')} className="p-1 border border-dashed text-xs rounded hover:bg-gray-100">+ Date</button>
                  <button onClick={() => addFormField('dropdown')} className="p-1 border border-dashed text-xs rounded hover:bg-gray-100">+ Dropdown</button>
                  <button onClick={() => addFormField('file')} className="p-1 border border-dashed text-xs rounded hover:bg-gray-100">+ File</button>
                  <button onClick={() => addFormField('customHtml')} className="p-1 border border-dashed text-xs rounded hover:bg-gray-100">+ Custom HTML</button>
                  <button onClick={() => addFormField('hiddenField')} className="p-1 border border-dashed text-xs rounded hover:bg-gray-100">+ Hidden Field</button>
                </div>
              </div>
            ) : (
              <div className="mt-3">
                <label htmlFor={`formJson-${id}`} className="block text-xs font-medium mb-1">Form JSON</label>
                <textarea
                  id={`formJson-${id}`}
                  value={formJson}
                  onChange={(e) => setFormJson(e.target.value)}
                  rows={15}
                  className="w-full p-1 text-xs border rounded font-mono resize-y"
                  placeholder="Enter JSON array of form field objects"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Refer to documentation for JSON structure and available keys.
                </p>
              </div>
            )}
          </div>

          {/* Node Options (common for form pages) */}
          <div className="border p-3 rounded-md">
            <h4 className="text-sm font-semibold mb-2">Form Display Options</h4>
            <div>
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
              <p className="text-xs text-gray-500 mt-1">Supports HTML. Populates HTML meta description.</p>
            </div>
            <div className="mt-3">
              <label htmlFor={`buttonLabel-${id}`} className="block text-xs font-medium mb-1">Button Label</label>
              <input
                id={`buttonLabel-${id}`}
                type="text"
                value={buttonLabel}
                onChange={(e) => setButtonLabel(e.target.value)}
                placeholder="e.g., Submit"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
          </div>
        </>
      )}

      {/* Form Ending Configuration */}
      {pageType === 'formEnding' && (
        <div className="border p-3 rounded-md">
          <h4 className="text-sm font-semibold mb-2">On Form Submission</h4>
          <div>
            <label htmlFor={`onFormSubmission-${id}`} className="block text-xs font-medium mb-1">Action</label>
            <select
              id={`onFormSubmission-${id}`}
              value={onFormSubmission}
              onChange={(e) => setOnFormSubmission(e.target.value)}
              className="w-full p-1 text-xs border rounded"
            >
              <option value="showCompletionScreen">Show Completion Screen</option>
              <option value="redirectToUrl">Redirect to URL</option>
              <option value="showText">Show Text</option>
            </select>
          </div>

          {onFormSubmission === 'showCompletionScreen' && (
            <div className="mt-3 space-y-2">
              <div>
                <label htmlFor={`completionTitle-${id}`} className="block text-xs font-medium mb-1">Completion Title (H1)</label>
                <input
                  id={`completionTitle-${id}`}
                  type="text"
                  value={completionTitle}
                  onChange={(e) => setCompletionTitle(e.target.value)}
                  placeholder="e.g., Thank You!"
                  className="w-full p-1 text-xs border rounded"
                />
              </div>
              <div>
                <label htmlFor={`completionMessage-${id}`} className="block text-xs font-medium mb-1">Completion Message</label>
                <textarea
                  id={`completionMessage-${id}`}
                  value={completionMessage}
                  onChange={(e) => setCompletionMessage(e.target.value)}
                  rows={3}
                  placeholder="e.g., Your submission has been received. We will contact you shortly."
                  className="w-full p-1 text-xs border rounded resize-y"
                />
                <p className="text-xs text-gray-500 mt-1">Use \n or &lt;br&gt; for line breaks.</p>
              </div>
              <div>
                <label htmlFor={`completionPageTitle-${id}`} className="block text-xs font-medium mb-1">Completion Page Title (Browser Tab)</label>
                <input
                  id={`completionPageTitle-${id}`}
                  type="text"
                  value={completionPageTitle}
                  onChange={(e) => setCompletionPageTitle(e.target.value)}
                  placeholder="e.g., Success!"
                  className="w-full p-1 text-xs border rounded"
                />
              </div>
            </div>
          )}

          {onFormSubmission === 'redirectToUrl' && (
            <div className="mt-3">
              <label htmlFor={`redirectUrl-${id}`} className="block text-xs font-medium mb-1">URL to Redirect To</label>
              <input
                id={`redirectUrl-${id}`}
                type="url"
                value={redirectUrl}
                onChange={(e) => setRedirectUrl(e.target.value)}
                placeholder="https://yourwebsite.com/thank-you"
                className="w-full p-1 text-xs border rounded"
              />
            </div>
          )}

          {onFormSubmission === 'showText' && (
            <div className="mt-3">
              <label htmlFor={`rawTextContent-${id}`} className="block text-xs font-medium mb-1">Raw Text / HTML Content</label>
              <textarea
                id={`rawTextContent-${id}`}
                value={rawTextContent}
                onChange={(e) => setRawTextContent(e.target.value)}
                rows={8}
                placeholder="Enter plain text or HTML to display."
                className="w-full p-1 text-xs border rounded font-mono resize-y"
              />
            </div>
          )}
        </div>
      )}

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
      color="blue" // Distinct color for form nodes
      nodeType="Form"
      hasTargetHandle={true}
      hasSourceHandle={true}
      configPanel={configPanel}
    />
  );
}
