// chatPromptNode.js — Constructs a chat prompt from system + user templates

import { useState, useEffect } from 'react';
import { BaseNode, NodeField, NodeTextarea, NodeSelect } from './BaseNode';
import { useStore } from '../store';

export const ChatPromptNode = ({ id, data }) => {
  const [system, setSystem] = useState(data?.system || 'You are a helpful assistant.');
  const [role,   setRole]   = useState(data?.role   || 'user');
  const updateNodeField     = useStore((state) => state.updateNodeField);

  useEffect(() => {
    updateNodeField(id, 'system', system);
    updateNodeField(id, 'role', role);
  }, []); // eslint-disable-line

  const handleSystemChange = (e) => {
    const val = e.target.value;
    setSystem(val);
    updateNodeField(id, 'system', val);
  };

  const handleRoleChange = (e) => {
    const val = e.target.value;
    setRole(val);
    updateNodeField(id, 'role', val);
  };

  return (
    <BaseNode
      id={id}
      title="Chat Prompt"
      color="#818cf8"   // indigo
      inputs={[{ id: 'context', label: 'context' }]}
      outputs={[
        { id: 'system',  label: 'system' },
        { id: 'prompt',  label: 'prompt' },
      ]}
      minHeight={140}
    >
      <NodeField label="System Prompt">
        <NodeTextarea
          value={system}
          rows={3}
          onChange={handleSystemChange}
          placeholder="You are a helpful assistant..."
        />
      </NodeField>
      <NodeField label="Role">
        <NodeSelect
          value={role}
          onChange={handleRoleChange}
          options={['user', 'assistant', 'system']}
        />
      </NodeField>
    </BaseNode>
  );
};
