// outputNode.js — refactored to use BaseNode

import { useState, useEffect } from 'react';
import { BaseNode, NodeField, NodeInput, NodeSelect } from './BaseNode';
import { useStore } from '../store';

export const OutputNode = ({ id, data }) => {
  const [name, setName]         = useState(data?.outputName || id.replace('customOutput-', 'output_'));
  const [outputType, setType]   = useState(data?.outputType || 'Text');
  const updateNodeField         = useStore((state) => state.updateNodeField);

  useEffect(() => {
    updateNodeField(id, 'outputName', name);
    updateNodeField(id, 'outputType', outputType);
  }, []); // eslint-disable-line

  const handleNameChange = (e) => {
    const val = e.target.value;
    setName(val);
    updateNodeField(id, 'outputName', val);
  };

  const handleTypeChange = (e) => {
    const val = e.target.value;
    setType(val);
    updateNodeField(id, 'outputType', val);
  };

  return (
    <BaseNode
      id={id}
      title="Output"
      color="#4ade80"
      inputs={[{ id: 'value', label: 'value' }]}
    >
      <NodeField label="Name">
        <NodeInput value={name} onChange={handleNameChange} />
      </NodeField>
      <NodeField label="Type">
        <NodeSelect
          value={outputType}
          onChange={handleTypeChange}
          options={['Text', 'Image', 'File', 'JSON']}
        />
      </NodeField>
    </BaseNode>
  );
};
