// inputNode.js — refactored to use BaseNode

import { useState, useEffect } from 'react';
import { BaseNode, NodeField, NodeInput, NodeSelect } from './BaseNode';
import { useStore } from '../store';

export const InputNode = ({ id, data }) => {
  const [name, setName]       = useState(data?.inputName || id.replace('customInput-', 'input_'));
  const [inputType, setType]  = useState(data?.inputType || 'Text');
  const updateNodeField       = useStore((state) => state.updateNodeField);

  useEffect(() => {
    updateNodeField(id, 'inputName', name);
    updateNodeField(id, 'inputType', inputType);
  }, []); // eslint-disable-line

  const handleNameChange = (e) => {
    const val = e.target.value;
    setName(val);
    updateNodeField(id, 'inputName', val);
  };

  const handleTypeChange = (e) => {
    const val = e.target.value;
    setType(val);
    updateNodeField(id, 'inputType', val);
  };

  return (
    <BaseNode
      id={id}
      title="Input"
      color="#38bdf8"
      outputs={[{ id: 'value', label: 'value' }]}
    >
      <NodeField label="Name">
        <NodeInput value={name} onChange={handleNameChange} />
      </NodeField>
      <NodeField label="Type">
        <NodeSelect
          value={inputType}
          onChange={handleTypeChange}
          options={['Text', 'File', 'Number', 'Boolean']}
        />
      </NodeField>
    </BaseNode>
  );
};
