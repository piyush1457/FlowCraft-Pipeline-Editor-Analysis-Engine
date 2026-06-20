// jsonFormatterNode.js — Parses, transforms, and re-serialises JSON data

import { useState, useEffect } from 'react';
import { BaseNode, NodeField, NodeInput, NodeSelect } from './BaseNode';
import { useStore } from '../store';

export const JSONFormatterNode = ({ id, data }) => {
  const [path,   setPath]   = useState(data?.path   || '');
  const [indent, setIndent] = useState(data?.indent || '2');
  const [mode,   setMode]   = useState(data?.mode   || 'Format');
  const updateNodeField       = useStore((state) => state.updateNodeField);

  useEffect(() => {
    updateNodeField(id, 'path', path);
    updateNodeField(id, 'indent', indent);
    updateNodeField(id, 'mode', mode);
  }, []); // eslint-disable-line

  const handleModeChange = (e) => {
    const val = e.target.value;
    setMode(val);
    updateNodeField(id, 'mode', val);
  };

  const handlePathChange = (e) => {
    const val = e.target.value;
    setPath(val);
    updateNodeField(id, 'path', val);
  };

  const handleIndentChange = (e) => {
    const val = e.target.value;
    setIndent(val);
    updateNodeField(id, 'indent', val);
  };

  return (
    <BaseNode
      id={id}
      title="JSON Formatter"
      color="#fb923c"   // warm orange
      inputs={[{ id: 'json_in', label: 'json in' }]}
      outputs={[{ id: 'json_out', label: 'json out' }, { id: 'extracted', label: 'extracted' }]}
    >
      <NodeField label="Mode">
        <NodeSelect
          value={mode}
          onChange={handleModeChange}
          options={['Format', 'Minify', 'Extract Path', 'Validate']}
        />
      </NodeField>
      {mode === 'Extract Path' && (
        <NodeField label="JSON Path (e.g. $.data.items)">
          <NodeInput
            value={path}
            onChange={handlePathChange}
            placeholder="$.key.subkey"
          />
        </NodeField>
      )}
      <NodeField label="Indent">
        <NodeSelect
          value={indent}
          onChange={handleIndentChange}
          options={['2', '4', 'tab']}
        />
      </NodeField>
    </BaseNode>
  );
};
