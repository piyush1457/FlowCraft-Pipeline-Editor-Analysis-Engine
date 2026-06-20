// ui.js — Pipeline canvas with drag-and-drop
// Registers all 9 node types and applies dark-mode canvas styling

import { useState, useRef, useCallback } from 'react';
import ReactFlow, { Controls, Background, MiniMap, BackgroundVariant } from 'reactflow';
import { useStore }          from './store';
import { shallow }           from 'zustand/shallow';

/* ── Original 4 nodes ── */
import { InputNode }          from './nodes/inputNode';
import { LLMNode }            from './nodes/llmNode';
import { OutputNode }         from './nodes/outputNode';
import { TextNode }           from './nodes/textNode';

/* ── 5 new nodes ── */
import { FileInputNode }      from './nodes/fileInputNode';
import { WebhookNode }        from './nodes/webhookNode';
import { ChatPromptNode }     from './nodes/chatPromptNode';
import { CodeExecutorNode }   from './nodes/codeExecutorNode';
import { JSONFormatterNode }  from './nodes/jsonFormatterNode';

import 'reactflow/dist/style.css';

const proOptions = { hideAttribution: true };

/* All node type registrations */
const nodeTypes = {
  customInput:   InputNode,
  llm:           LLMNode,
  customOutput:  OutputNode,
  text:          TextNode,
  fileInput:     FileInputNode,
  webhook:       WebhookNode,
  chatPrompt:    ChatPromptNode,
  codeExecutor:  CodeExecutorNode,
  jsonFormatter: JSONFormatterNode,
};

const selector = (state) => ({
  nodes:         state.nodes,
  edges:         state.edges,
  getNodeID:     state.getNodeID,
  addNode:       state.addNode,
  onNodesChange: state.onNodesChange,
  onEdgesChange: state.onEdgesChange,
  onConnect:     state.onConnect,
});

export const PipelineUI = () => {
  const reactFlowWrapper                   = useRef(null);
  const [reactFlowInstance, setInstance]   = useState(null);

  const { nodes, edges, getNodeID, addNode, onNodesChange, onEdgesChange, onConnect }
    = useStore(selector, shallow);

  const onDrop = useCallback((event) => {
    event.preventDefault();

    const bounds  = reactFlowWrapper.current.getBoundingClientRect();
    const rawData = event?.dataTransfer?.getData('application/reactflow');
    if (!rawData) return;

    const { nodeType: type } = JSON.parse(rawData);
    if (!type) return;

    const position = reactFlowInstance.project({
      x: event.clientX - bounds.left,
      y: event.clientY - bounds.top,
    });

    const nodeID  = getNodeID(type);
    addNode({ id: nodeID, type, position, data: { id: nodeID, nodeType: type } });
  }, [reactFlowInstance]);  // eslint-disable-line

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  /* Minimap node colors by type */
  const minimapNodeColor = (node) => {
    const map = {
      customInput:  '#38bdf8',
      llm:          '#a78bfa',
      customOutput: '#4ade80',
      text:         '#f59e0b',
      fileInput:    '#06b6d4',
      webhook:      '#f97316',
      chatPrompt:   '#818cf8',
      codeExecutor: '#10b981',
      jsonFormatter:'#fb923c',
    };
    return map[node.type] || '#7c3aed';
  };

  return (
    <div ref={reactFlowWrapper} style={{ width: '100%', height: '100%' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onInit={setInstance}
        nodeTypes={nodeTypes}
        proOptions={proOptions}
        snapGrid={[16, 16]}
        snapToGrid
        connectionLineType="smoothstep"
        connectionLineStyle={{ stroke: '#7c3aed', strokeWidth: 2 }}
        defaultEdgeOptions={{
          type: 'smoothstep',
          animated: true,
          style: { stroke: '#7c3aed', strokeWidth: 2 },
        }}
        fitView
        fitViewOptions={{ padding: 0.2 }}
      >
        {/* Dot-grid background */}
        <Background
          variant={BackgroundVariant.Dots}
          color="#30363d"
          gap={24}
          size={1}
        />
        <Controls />
        <MiniMap
          nodeColor={minimapNodeColor}
          nodeStrokeWidth={2}
          zoomable
          pannable
        />
      </ReactFlow>
    </div>
  );
};
