'use client';

import { useState, useCallback, useRef, useMemo } from 'react';
import ReactFlow, {
  Node,
  Controls,
  Background,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  ReactFlowProvider,
  useReactFlow
} from 'reactflow';
import 'reactflow/dist/style.css';
import { 
  SlackNode, 
  LLMNode, 
  TriggerNode, 
  ConditionalNode,
  LoopNode,
  TransformNode,
  DelayNode,
  FilterNode,
  SwitchNode,
  ButtonNode,
  ChatTriggerNode,
  // New integration nodes
  APINode,
  DatabaseNode,
  EmailNode,
  WebhookNode,
  FileNode,
  JSONNode,
  RSSFeedNode,
  RssFeedTriggerNode,
  ActivationTriggerNode,
  AggregateNode,
  CodeNode,
  ConvertToFileNode,
  CryptoNode,
  EditFieldsNode,
  EditImageNode,
  EvaluationNode,
  DebugHelperNode,
  AITransformNode,
  ErrorTriggerNode,
  EmailTriggerIMAPNode,
  CompressionNode,
  DateTimeNode,
  CompareDatasetsNode,
  RespondToWebhookNode,
  ScheduleTriggerNode,
  ExecuteSubworkflowNode,
  ExecuteSubworkflowTriggerNode,
  XMLNode,
  FormNode,
  FormTriggerNode,
  FTPNode,
  GitNode,
  GraphQLNode,
  HTMLNode,
  HttpRequestNode,
  JWTNode,
  LDAPNode,
  MergeNode,
  NoOperationNode,
  ReadWriteFilesNode,
  RemoveDuplicatesNode,
  RenameKeysNode,
  SSHNode,
  SortNode,
  SplitOutNode,
  StopAndErrorNode,
  SummarizeNode,

} from '../components/nodes';
import { WorkflowNavbar } from '../components/WorkflowNavbar';
import React from 'react';
import { NodeSidebar } from './components/NodeSidebar';
import { nodeCategories } from './nodeConfig';

// Define nodeTypes outside the component to prevent recreation on each render
const nodeTypes = {
  slack: SlackNode,
  llm: LLMNode,
  trigger: TriggerNode,
  conditional: ConditionalNode,
  loop: LoopNode,
  transform: TransformNode,
  delay: DelayNode,
  filter: FilterNode,
  switch: SwitchNode,
  button: ButtonNode,
  chattrigger: ChatTriggerNode,
  api: APINode,
  database: DatabaseNode,
  email: EmailNode,
  webhook: WebhookNode,
  file: FileNode,
  json: JSONNode,
  rssfeed: RSSFeedNode,
  rssfeedtrigger: RssFeedTriggerNode,
  activationtrigger: ActivationTriggerNode,
  aggregate: AggregateNode,
  code: CodeNode,
  converttofile: ConvertToFileNode,
  crypto: CryptoNode,
  editfields: EditFieldsNode,
  editimage: EditImageNode,
  evaluation: EvaluationNode,
  debughelper: DebugHelperNode,
  aitransform: AITransformNode,
  errortrigger: ErrorTriggerNode,
  emailtriggerimap: EmailTriggerIMAPNode,
  compression: CompressionNode,
  datetime: DateTimeNode,
  comparedatasets: CompareDatasetsNode,
  respondtowebhook: RespondToWebhookNode,
  schedultrigger: ScheduleTriggerNode,
  executesubworkflow: ExecuteSubworkflowNode,
  executesubworkflowtrigger: ExecuteSubworkflowTriggerNode,
  xml: XMLNode,
  form: FormNode,
  formtrigger: FormTriggerNode,
  ftp: FTPNode,
  git: GitNode,
  graphql: GraphQLNode,
  html: HTMLNode,
  httprequest: HttpRequestNode,
  jwt: JWTNode,
  ldap: LDAPNode,
  merge: MergeNode,
  nooperation: NoOperationNode,
  readwritefiles: ReadWriteFilesNode,
  removeduplicates: RemoveDuplicatesNode,
  renamekeys: RenameKeysNode,
  ssh: SSHNode,
  sort: SortNode,
  splitout: SplitOutNode,
  stopanderror: StopAndErrorNode,
  summarize: SummarizeNode,
};

// Create a wrapper component that uses the ReactFlowProvider
function FlowCanvas() {
  // Example of creating nodes with the correct icon paths
  const initialNodes = [
  ];

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { project } = useReactFlow();
  const [workflowName, setWorkflowName] = useState('New Workflow');
  const [policy, setPolicy] = useState('unsupervised');

  // Navbar action handlers
  const handlePublish = () => {
    alert('Publishing workflow...');
    // Implement publish logic
  };

  const handleTest = () => {
    alert('Testing workflow...');
    // Implement test logic
  };

  const handleRun = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
        alert('You must be logged in to run a workflow.');
        return;
    }

    // A project ID is required to save a workflow. 
    // This should be stored when the user enters the workflow editor page.
    const projectId = localStorage.getItem('currentProjectId');
    if (!projectId) {
        alert('Could not find the project context. Please go back to the projects page and select a project.');
        return;
    }

    // --- Always save the workflow to ensure the latest version is executed ---
    // This function will handle both creating a new workflow and updating an existing one.
    const saveOrUpdateWorkflow = async () => {
        // Format nodes correctly for the backend API
        const formattedNodes = nodes.map(node => ({
            id: node.id,
            type: node.type,
            config: node.data.config || {},
            position: node.position,
        }));

        // The payload now matches the Go backend's CreateWorkflowRequest struct
        const payload = {
            name: workflowName,
            project_id: projectId,
            policy: policy,
            nodes: formattedNodes,
        };

        // For this simplified logic, we'll always use POST. 
        // A more advanced implementation might use PUT to update an existing workflow ID.
        // For now, creating a new version on each run is safer.
        const response = await fetch('http://localhost:8080/workflows', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Failed to save workflow: ${errorText}`);
        }

        const saveData = await response.json();
        // Correctly parse the ID from the nested 'workflow' object
        if (!saveData.workflow || !saveData.workflow.id) {
             throw new Error('Saved workflow data is invalid. Missing ID.');
        }
        
        const newWorkflowId = saveData.workflow.id;
        // Store the newly created workflow ID for potential future use
        localStorage.setItem('currentWorkflowId', newWorkflowId);
        return newWorkflowId;
    };


    try {
        console.log("Saving workflow before execution...");
        const workflowId = await saveOrUpdateWorkflow();
        console.log(`Workflow saved successfully. New ID: ${workflowId}`);

        // Format edges for the backend
        const formattedEdges = edges.map(edge => ({
            source: edge.source,
            target: edge.target
        }));

        console.log('Executing workflow with edges:', formattedEdges);

        // Now run the workflow using the guaranteed valid ID
        const executeResponse = await fetch(`http://localhost:8080/workflows/${workflowId}/execute`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ edges: formattedEdges }),
        });

        if (executeResponse.ok) {
            const data = await executeResponse.json();
            alert(`Workflow execution queued! Run ID: ${data.run_id}`);
        } else {
            const errorText = await executeResponse.text();
            console.error('Failed to run workflow:', errorText);
            alert(`Failed to run workflow: ${errorText}`);
        }
    } catch (error) {
        console.error('An error occurred during the run process:', error);
        alert(error.message);
    }
};

  const handleAccessControl = () => {
    alert('Opening access control settings...');
    // Implement access control logic
  };

  const handleVersionHistory = () => {
    alert('Opening version history...');
    // Implement version history logic
  };

  const handleShare = () => {
    alert('Opening share dialog...');
    // Implement share logic
  };

  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    // Check if the click is on an info button or tooltip
    const target = event.target as HTMLElement;
    if (
      target.tagName === 'BUTTON' || 
      target.closest('button')?.innerText === 'ℹ' ||
      target.closest('[role="tooltip"]')
    ) {
      // Don't select the node if clicking on info button or tooltip
      event.stopPropagation();
      return;
    }
    
    setSelectedNode(node.id);
  }, []);

  const onPaneClick = useCallback((event: React.MouseEvent) => {
    // Check if the click is on a tooltip
    const target = event.target as HTMLElement;
    if (
      target.tagName === 'BUTTON' || 
      target.closest('button')?.innerText === 'ℹ' ||
      target.closest('[role="tooltip"]')
    ) {
      // Don't deselect if clicking on info button or tooltip
      event.stopPropagation();
      return;
    }
    
    setSelectedNode(null);
  }, []);

  const onKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === 'Delete' || event.key === 'Backspace') {
        if (selectedNode) {
          setNodes((nds) => nds.filter((node) => node.id !== selectedNode));
          setEdges((eds) => eds.filter(
            (edge) => edge.source !== selectedNode && edge.target !== selectedNode
          ));
          setSelectedNode(null);
        }
      }
    },
    [selectedNode]
  );

  
  // Add event listener for key press
  React.useEffect(() => {
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [onKeyDown]);

  const deleteNode = useCallback(() => {
    if (selectedNode) {
      setNodes((nds) => nds.filter((node) => node.id !== selectedNode));
      setEdges((eds) => eds.filter(
        (edge) => edge.source !== selectedNode && edge.target !== selectedNode
      ));
      setSelectedNode(null);
    }
  }, [selectedNode, setNodes, setEdges]);

  const onConnect = useCallback(
    (params: Connection) => {
      console.log('Creating edge:', params);
      setEdges((eds) => addEdge(params, eds));
    },
    [setEdges]
  );

  // onNodesChange and onEdgesChange are now handled by useNodesState and useEdgesState hooks

  const onDragOver = (event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  };

  const onDrop = (event) => {
    event.preventDefault();
    const type = event.dataTransfer.getData('application/reactflow');
    
    const reactFlowBounds = reactFlowWrapper.current?.getBoundingClientRect();
    const position = reactFlowBounds
      ? project({
          x: event.clientX - reactFlowBounds.left,
          y: event.clientY - reactFlowBounds.top,
        })
      : { x: event.clientX - 50, y: event.clientY - 50 };
    
    // Find node definition from config
    let nodeData = { label: `${type.charAt(0).toUpperCase() + type.slice(1)} Node`, description: '', icon: '' };
    
    for (const category of nodeCategories) {
      const nodeDefinition = category.nodes.find(node => node.type === type);
      if (nodeDefinition) {
        nodeData = {
          label: nodeDefinition.label,
          description: nodeDefinition.description,
          icon: nodeDefinition.icon
        };
        break;
      }
    }
    
    const newNode = {
      id: `${type}-${Date.now()}`,
      type,
      position,
      data: {
        ...nodeData,
        expanded: false
      },
    };
    
    setNodes((nds) => nds.concat(newNode));
  };

  const saveWorkflow = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('You must be logged in to save a workflow');
      return;
    }
  
    // Format nodes to match the backend's expected structure
    const formattedNodes = nodes.map(node => ({
      id: node.id, // <-- THIS IS THE FIX
      type: node.type,
      config: node.data.config || {},
      position: node.position
    }));
  
    const projectId = localStorage.getItem('currentProjectId');
    const workflow = { 
      name: workflowName, 
      project_id: projectId,
      policy: policy,
      nodes: formattedNodes 
    };
  
    console.log('Saving workflow:', workflow);
  
    const response = await fetch('http://localhost:8080/workflows', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(workflow),
    });
    
    if (response.ok) {
      const data = await response.json();
      localStorage.setItem('currentWorkflowId', data.id);
      alert('Workflow saved!');
    } else {
      const errorText = await response.text();
      console.error('Failed to save workflow:', errorText);
      alert(`Failed to save workflow: ${errorText}`);
    }
  };

  return (
    <div className="flex flex-col h-screen">
      <WorkflowNavbar
        workflowName={workflowName}
        onPublish={handlePublish}
        onTest={handleTest}
        onRun={handleRun}
        onAccessControl={handleAccessControl}
        onVersionHistory={handleVersionHistory}
        onShare={handleShare}
        policy={policy}
        onPolicyChange={setPolicy}
      />
      
      <div className="flex flex-1 overflow-hidden">
        <NodeSidebar
          selectedNode={selectedNode}
          onSaveWorkflow={saveWorkflow}
          onDeleteNode={deleteNode}
        />
        
        <div className="flex-1" ref={reactFlowWrapper}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onDrop={onDrop}
            onDragOver={onDragOver}
            nodeTypes={nodeTypes}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            fitView
          >
            <Controls />
            <Background />
            <MiniMap />
          </ReactFlow>
        </div>
      </div>
    </div>
  );
}

// Main component that wraps FlowCanvas with ReactFlowProvider
export default function BuilderPage() {
  return (
    <ReactFlowProvider>
      <FlowCanvas />
    </ReactFlowProvider>
  );
}
