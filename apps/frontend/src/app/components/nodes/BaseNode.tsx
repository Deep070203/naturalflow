import React, { useState, useEffect, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Handle, Position } from 'reactflow';
import { NodeData } from './NodeData'; // Assuming you have this type definition

interface BaseNodeProps {
  data: NodeData;
  id: string;
  color: string;
  nodeType: string;
  icon?: ReactNode;
  hasTargetHandle?: boolean;
  hasSourceHandle?: boolean;
  configPanel: ReactNode;
}

// This is the separate Modal Component that will be rendered in a Portal.
const ConfigModal = ({ isOpen, onClose, nodeType, children }: { isOpen: boolean; onClose: () => void; nodeType: string; children: ReactNode }) => {
  if (!isOpen) return null;

  return createPortal(
    <>
      {/* Modal Overlay: Covers the entire screen */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black bg-opacity-60 z-40"
        aria-hidden="true"
      ></div>

      {/* Modal Centering Container: Also covers the entire screen and uses flexbox to center */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* The Modal Panel itself:
          - Uses w-full on mobile, and w-1/2 (50%) on medium screens and up.
          - max-h-[90vh] ensures it doesn't exceed 90% of the viewport height.
          - flex and flex-col are critical for enabling the inner div to scroll.
        */}
        <div className="bg-white rounded-lg shadow-2xl w-full md:w-1/2 max-h-[90vh] flex flex-col">
          {/* Modal Header */}
          <div className="flex justify-between items-center p-4 border-b flex-shrink-0">
            <h3 className="text-lg font-semibold">Configure {nodeType} Node</h3>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-800"
              aria-label="Close panel"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
          </div>
          
          {/* Scrollable Content Area: This div will scroll if the content overflows */}
          <div className="p-6 overflow-y-auto">
            {children}
          </div>
        </div>
      </div>
    </>,
    document.body // This is the key to the portal: render directly into the <body>
  );
};


export function BaseNode({
  data,
  id,
  color,
  nodeType,
  icon,
  hasTargetHandle = true,
  hasSourceHandle = true,
  configPanel,
}: BaseNodeProps) {
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  
  // We need to ensure we're on the client before rendering the portal
  const [isClient, setIsClient] = useState(false);
  useEffect(() => {
    setIsClient(true);
  }, []);

  const headerStyle = {
    backgroundColor: color,
  };

  return (
    <>
      {/* --- The Node Itself (No changes here) --- */}
      <div className="w-64 bg-white border-2 border-gray-300 rounded-lg shadow-md">
        <div style={headerStyle} className="p-2 rounded-t-md text-white">
          <div className="flex items-center gap-2">
            {icon && <div className="w-5 h-5">{icon}</div>}
            <div className="font-bold text-sm">{nodeType}</div>
          </div>
          <div className="text-xs truncate mt-1 opacity-90">{data.label || 'Click to configure'}</div>
        </div>
        <div className="p-3">
          <p className="text-xs text-gray-600 mb-3">
            Click the button below to set up this node's action.
          </p>
          <button
            onClick={() => setIsPanelOpen(true)}
            className="w-full p-1 bg-gray-200 text-gray-700 text-xs rounded hover:bg-gray-300 border border-gray-400"
          >
            Configure
          </button>
        </div>
        {hasTargetHandle && (
          <Handle
            type="target"
            position={Position.Left}
            className="w-3 h-3 !bg-gray-400"
          />
        )}
        {hasSourceHandle && (
          <Handle
            type="source"
            position={Position.Right}
            className="w-3 h-3 !bg-gray-400"
          />
        )}
      </div>

      {/* --- Render the Modal using the Portal --- */}
      {isClient && (
        <ConfigModal 
          isOpen={isPanelOpen} 
          onClose={() => setIsPanelOpen(false)} 
          nodeType={nodeType}
        >
          {configPanel}
        </ConfigModal>
      )}
    </>
  );
}
