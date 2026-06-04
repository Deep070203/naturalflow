export interface NodeCategory {
  id: string;
  name: string;
  color: string;
  nodes: NodeDefinition[];
}

export interface NodeDefinition {
  type: string;
  label: string;
  description: string;
  icon: string;
  color: string;
}

export const nodeCategories: NodeCategory[] = [
  {
    id: 'triggers',
    name: 'Triggers',
    color: 'bg-yellow-400',
    nodes: [
      { type: 'trigger', label: 'Trigger Node', description: 'Start the workflow', icon: '/trigger-icon.svg', color: 'bg-yellow-400' },
      { type: 'button', label: 'Button', description: 'Trigger an action manually', icon: '/button-icon.svg', color: 'bg-red-400' },
      { type: 'chattrigger', label: 'Chat Trigger', description: 'Trigger from chat', icon: '/chat-icon.svg', color: 'bg-indigo-400' },
      { type: 'errortrigger', label: 'Error Trigger', description: 'Trigger on errors', icon: '/error-icon.svg', color: 'bg-red-400' },
      { type: 'emailtriggerimap', label: 'Email Trigger (IMAP)', description: 'Trigger from emails', icon: '/email-icon.svg', color: 'bg-blue-400' },
      { type: 'activationtrigger', label: 'Activation Trigger', description: 'Manual activation trigger', icon: '/activation-icon.svg', color: 'bg-orange-400' },
    ]
  },
  {
    id: 'core',
    name: 'Core',
    color: 'bg-lime-400',
    nodes: [
      { type: 'aggregate', label: 'Aggregate', description: 'Aggregate data', icon: '/aggregate-icon.svg', color: 'bg-indigo-400' },
      {type: 'aitransform', label: 'AI Transform', description: 'Transform data with AI', icon: '/ai-icon.svg', color: 'bg-rose-400' },
      { type: 'code', label: 'Code', description: 'Run custom code', icon: '/code-icon.svg', color: 'bg-red-400' },
      { type: 'crypto', label: 'Crypto', description: 'Cryptographic operations', icon: '/crypto-icon.svg', color: 'bg-cyan-400' },
      { type: 'comparedatasets', label: 'Compare Datasets', description: 'Compare data sets', icon: '/compare-icon.svg', color: 'bg-yellow-400' },
      { type: 'compression', label: 'Compression', description: 'Compress data', icon: '/compress-icon.svg', color: 'bg-blue-400' },
      { type: 'datetime', label: 'Date/Time', description: 'Date and time operations', icon: '/datetime-icon.svg', color: 'bg-orange-400' },
      { type: 'converttofile', label: 'Convert to File', description: 'Convert data to file', icon: '/convert-icon.svg', color: 'bg-cyan-400' },
      { type: 'debughelper', label: 'Debug Helper', description: 'Debug workflow', icon: '/debug-icon.svg', color: 'bg-teal-400' },
      { type: 'editfields', label: 'Edit Fields', description: 'Edit field values', icon: '/edit-icon.svg', color: 'bg-green-400' },
      { type: 'editimage', label: 'Edit Image', description: 'Edit image data', icon: '/edit-image-icon.svg', color: 'bg-red-400' },
      { type: 'evaluation', label: 'Evaluation', description: 'Evaluate expressions', icon: '/eval-icon.svg', color: 'bg-yellow-400' },
      { type: 'executecmd', label: 'Execute Command', description: 'Run system commands', icon: '/cmd-icon.svg', color: 'bg-red-400' },
      { type: 'executesubworkflow', label: 'Execute SubWorkflow', description: 'Run sub-workflows', icon: '/subflow-icon.svg', color: 'bg-fuchsia-400' },
      { type: 'extractfromfile', label: 'Extract From File', description: 'Extract data from files', icon: '/extract-icon.svg', color: 'bg-orange-400' },
      { type: 'form', label: 'Form', description: 'User input forms', icon: '/form-icon.svg', color: 'bg-yellow-400' },
      { type: 'ftp', label: 'FTP', description: 'File transfer protocol', icon: '/ftp-icon.svg', color: 'bg-red-400' },
      { type: 'git', label: 'Git', description: 'Git operations', icon: '/git-icon.svg', color: 'bg-lime-400' },
      { type: 'graphql', label: 'GraphQL', description: 'GraphQL queries', icon: '/graphql-icon.svg', color: 'bg-cyan-400' },
      { type: 'html', label: 'HTML', description: 'HTML processing', icon: '/html-icon.svg', color: 'bg-pink-400' },
      { type: 'httprequest', label: 'HTTP Request', description: 'Make HTTP requests', icon: '/http-icon.svg', color: 'bg-purple-400' },
      { type: 'json', label: 'JSON', description: 'JSON operations', icon: '/json-icon.svg', color: 'bg-green-400' },
      { type: 'jwt', label: 'JWT', description: 'JWT token operations', icon: '/jwt-icon.svg', color: 'bg-blue-400' },
      { type: 'ldap', label: 'LDAP', description: 'LDAP operations', icon: '/ldap-icon.svg', color: 'bg-lime-400' },
      { type: 'llm', label: 'LLM', description: 'Language model operations', icon: '/llm-icon.svg', color: 'bg-rose-400' },
      { type: 'merge', label: 'Merge', description: 'Merge data', icon: '/merge-icon.svg', color: 'bg-teal-400' },
      { type: 'nooperation', label: 'No Operation', description: 'No operation', icon: '/no-op-icon.svg', color: 'bg-lime-400' },
      { type: 'readwritefiles', label: 'Read/Write Files', description: 'Read and write files', icon: '/file-icon.svg', color: 'bg-red-400' },
      { type: 'removeduplicates', label: 'Remove Duplicates', description: 'Remove duplicate data', icon: '/remove-duplicates-icon.svg', color: 'bg-yellow-400' },
      { type: 'respondtowebhook', label: 'Respond to Webhook', description: 'Respond to webhooks', icon: '/respond-icon.svg', color: 'bg-purple-400' },
      { type: 'sort', label: 'Sort', description: 'Sort data', icon: '/sort-icon.svg', color: 'bg-indigo-400' },
      { type: 'splitout', label: 'Split Out', description: 'Split data into batches', icon: '/split-icon.svg', color: 'bg-green-400' },
      { type: 'ssh', label: 'SSH', description: 'SSH operations', icon: '/ssh-icon.svg', color: 'bg-orange-400' },
      { type: 'stopanderror', label: 'Stop and Error', description: 'Stop and error', icon: '/stop-icon.svg', color: 'bg-red-400' },
      { type: 'summarize', label: 'Summarize', description: 'Summarize data', icon: '/summarize-icon.svg', color: 'bg-lime-400' },
      { type: 'xml', label: 'XML', description: 'XML operations', icon: '/xml-icon.svg', color: 'bg-cyan-400' }

    ]
  },
  {
    id: 'logic',
    name: 'Logic',
    color: 'bg-orange-400',
    nodes: [
      { type: 'conditional', label: 'Conditional (If/Else)', description: 'Branch based on condition', icon: '/conditional-icon.svg', color: 'bg-orange-400' },
      { type: 'switch', label: 'Switch (Case)', description: 'Multiple branching paths', icon: '/switch-icon.svg', color: 'bg-pink-400' },
      { type: 'loop', label: 'Loop', description: 'Repeat actions', icon: '/loop-icon.svg', color: 'bg-purple-400' },
    ]
  },
  {
    id: 'data',
    name: 'Data',
    color: 'bg-indigo-400',
    nodes: [
      { type: 'transform', label: 'Transform', description: 'Transform data', icon: '/transform-icon.svg', color: 'bg-indigo-400' },
      { type: 'filter', label: 'Filter', description: 'Filter data', icon: '/filter-icon.svg', color: 'bg-teal-400' },
      { type: 'file', label: 'File', description: 'File operations', icon: '/file-icon.svg', color: 'bg-lime-400' },
      { type: 'api', label: 'API', description: 'API requests', icon: '/api-icon.svg', color: 'bg-rose-400' },
      { type: 'webhook', label: 'Webhook', description: 'Webhook operations', icon: '/webhook-icon.svg', color: 'bg-fuchsia-400' },
    ]
  },
  {
    id: 'utilities',
    name: 'Utilities',
    color: 'bg-gray-400',
    nodes: [
      { type: 'delay', label: 'Delay', description: 'Wait for specified time', icon: '/delay-icon.svg', color: 'bg-gray-400' },
    ]
  },
  {
    id: 'integrations',
    name: 'Integrations',
    color: 'bg-blue-400',
    nodes: [
      { type: 'slack', label: 'Slack', description: 'Slack integration', icon: '/slack-icon.svg', color: 'bg-blue-400' },
      { type: 'email', label: 'Email', description: 'Email operations', icon: '/email-icon.svg', color: 'bg-green-400' },
      { type: 'database', label: 'Database', description: 'Database operations', icon: '/database-icon.svg', color: 'bg-purple-400' },
      { type: 'rssfeed', label: 'RSS Feed', description: 'RSS feed processing', icon: '/rss-icon.svg', color: 'bg-orange-400' },
    ]
  }
];