// llmNode.js — refactored to use BaseNode

import { useState, useEffect } from 'react';
import { BaseNode, NodeField, NodeSelect } from './BaseNode';
import { useStore } from '../store';

export const LLMNode = ({ id, data }) => {
  const [model, setModel] = useState(data?.model || 'gpt-4o');
  const updateNodeField   = useStore((state) => state.updateNodeField);

  useEffect(() => {
    updateNodeField(id, 'model', model);
  }, []); // eslint-disable-line

  const handleModelChange = (e) => {
    const val = e.target.value;
    setModel(val);
    updateNodeField(id, 'model', val);
  };

  return (
    <BaseNode
      id={id}
      title="LLM"
      color="#a78bfa"
      inputs={[
        { id: 'system', label: 'system' },
        { id: 'prompt', label: 'prompt' },
      ]}
      outputs={[{ id: 'response', label: 'response' }]}
    >
      <NodeField label="Model">
        <NodeSelect
          value={model}
          onChange={handleModelChange}
          options={['gpt-4o', 'gpt-4-turbo', 'gpt-3.5-turbo', 'claude-3-opus', 'claude-3-sonnet', 'gemini-1.5-pro']}
        />
      </NodeField>
    </BaseNode>
  );
};
