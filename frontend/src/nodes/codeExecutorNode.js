// codeExecutorNode.js — Executes a code snippet in a sandboxed environment

import { useState, useEffect } from 'react';
import { BaseNode, NodeField, NodeTextarea, NodeSelect } from './BaseNode';
import { useStore } from '../store';

export const CodeExecutorNode = ({ id, data }) => {
  const [lang,    setLang]    = useState(data?.lang    || 'Python');
  const [code,    setCode]    = useState(data?.code    || '# Write your code here\nresult = input_data');
  const [timeout, setTimeout_] = useState(data?.timeout || '30');
  const updateNodeField       = useStore((state) => state.updateNodeField);

  useEffect(() => {
    updateNodeField(id, 'lang', lang);
    updateNodeField(id, 'code', code);
    updateNodeField(id, 'timeout', timeout);
  }, []); // eslint-disable-line

  const handleLangChange = (e) => {
    const val = e.target.value;
    setLang(val);
    updateNodeField(id, 'lang', val);
  };

  const handleCodeChange = (e) => {
    const val = e.target.value;
    setCode(val);
    updateNodeField(id, 'code', val);
  };

  const handleTimeoutChange = (e) => {
    const val = e.target.value;
    setTimeout_(val);
    updateNodeField(id, 'timeout', val);
  };

  return (
    <BaseNode
      id={id}
      title="Code Executor"
      color="#10b981"   // emerald
      inputs={[{ id: 'input_data', label: 'input' }, { id: 'env', label: 'env vars' }]}
      outputs={[{ id: 'result', label: 'result' }, { id: 'stderr', label: 'error' }]}
      minHeight={160}
    >
      <NodeField label="Language">
        <NodeSelect
          value={lang}
          onChange={handleLangChange}
          options={['Python', 'JavaScript', 'Bash', 'TypeScript']}
        />
      </NodeField>
      <NodeField label="Code">
        <NodeTextarea
          value={code}
          rows={4}
          onChange={handleCodeChange}
          style={{ fontFamily: "'Fira Code', 'Courier New', monospace", fontSize: 11 }}
        />
      </NodeField>
      <NodeField label="Timeout (s)">
        <NodeSelect
          value={timeout}
          onChange={handleTimeoutChange}
          options={['10', '30', '60', '120']}
        />
      </NodeField>
    </BaseNode>
  );
};
