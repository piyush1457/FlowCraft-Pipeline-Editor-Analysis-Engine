// webhookNode.js — Receives data via HTTP webhook

import { useState, useEffect } from 'react';
import { BaseNode, NodeField, NodeInput, NodeSelect } from './BaseNode';
import { useStore } from '../store';

export const WebhookNode = ({ id, data }) => {
  const [path,   setPath]   = useState(data?.path   || '/webhook');
  const [method, setMethod] = useState(data?.method || 'POST');
  const [auth,   setAuth]   = useState(data?.auth   || 'None');
  const updateNodeField       = useStore((state) => state.updateNodeField);

  useEffect(() => {
    updateNodeField(id, 'path', path);
    updateNodeField(id, 'method', method);
    updateNodeField(id, 'auth', auth);
  }, []); // eslint-disable-line

  const handlePathChange = (e) => {
    const val = e.target.value;
    setPath(val);
    updateNodeField(id, 'path', val);
  };

  const handleMethodChange = (e) => {
    const val = e.target.value;
    setMethod(val);
    updateNodeField(id, 'method', val);
  };

  const handleAuthChange = (e) => {
    const val = e.target.value;
    setAuth(val);
    updateNodeField(id, 'auth', val);
  };

  return (
    <BaseNode
      id={id}
      title="Webhook"
      color="#f97316"   // orange
      outputs={[{ id: 'body', label: 'body' }, { id: 'headers', label: 'headers' }]}
    >
      <NodeField label="Path">
        <NodeInput
          value={path}
          onChange={handlePathChange}
          placeholder="/webhook"
        />
      </NodeField>
      <NodeField label="Method">
        <NodeSelect
          value={method}
          onChange={handleMethodChange}
          options={['GET', 'POST', 'PUT', 'PATCH', 'DELETE']}
        />
      </NodeField>
      <NodeField label="Auth">
        <NodeSelect
          value={auth}
          onChange={handleAuthChange}
          options={['None', 'API Key', 'Bearer Token', 'Basic']}
        />
      </NodeField>
    </BaseNode>
  );
};
