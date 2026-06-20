// fileInputNode.js — File upload input node

import { useState, useEffect } from 'react';
import { BaseNode, NodeField, NodeSelect } from './BaseNode';
import { useStore } from '../store';

export const FileInputNode = ({ id, data }) => {
  const [accept, setAccept]   = useState(data?.accept   || '*/*');
  const [multiple, setMulti]  = useState(data?.multiple || 'false');
  const updateNodeField       = useStore((state) => state.updateNodeField);

  useEffect(() => {
    updateNodeField(id, 'accept', accept);
    updateNodeField(id, 'multiple', multiple);
  }, []); // eslint-disable-line

  const handleAcceptChange = (e) => {
    const val = e.target.value;
    setAccept(val);
    updateNodeField(id, 'accept', val);
  };

  const handleMultiChange = (e) => {
    const val = e.target.value;
    setMulti(val);
    updateNodeField(id, 'multiple', val);
  };

  return (
    <BaseNode
      id={id}
      title="File Input"
      color="#06b6d4"   // cyan
      outputs={[{ id: 'file', label: 'file' }, { id: 'filename', label: 'name' }]}
    >
      <NodeField label="Accept Types">
        <NodeSelect
          value={accept}
          onChange={handleAcceptChange}
          options={[
            { value: '*/*',         label: 'Any File' },
            { value: 'image/*',     label: 'Images' },
            { value: '.pdf',        label: 'PDF' },
            { value: '.csv,.xlsx',  label: 'Spreadsheet' },
            { value: '.txt,.md',    label: 'Text / Markdown' },
          ]}
        />
      </NodeField>
      <NodeField label="Multiple Files">
        <NodeSelect
          value={multiple}
          onChange={handleMultiChange}
          options={['false', 'true']}
        />
      </NodeField>
    </BaseNode>
  );
};
