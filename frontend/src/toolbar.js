// toolbar.js — Floating pill-shaped toolbar, centered at top of canvas

import { DraggableNode } from './draggableNode';

/* Node catalogue with monochrome config */
const NODE_TYPES = [
  /* original 4 */
  { type: 'customInput',    label: 'Input',          icon: '⬇',  color: '#8b949e' },
  { type: 'llm',            label: 'LLM',            icon: '🤖', color: '#8b949e' },
  { type: 'customOutput',   label: 'Output',         icon: '⬆',  color: '#8b949e' },
  { type: 'text',           label: 'Text',           icon: '📝', color: '#8b949e' },
  /* 5 new nodes */
  { type: 'fileInput',      label: 'File Input',     icon: '📂', color: '#8b949e' },
  { type: 'webhook',        label: 'Webhook',        icon: '🔗', color: '#8b949e' },
  { type: 'chatPrompt',     label: 'Chat Prompt',    icon: '💬', color: '#8b949e' },
  { type: 'codeExecutor',   label: 'Code Exec',      icon: '⚙️', color: '#8b949e' },
  { type: 'jsonFormatter',  label: 'JSON Format',    icon: '{ }', color: '#8b949e' },
];

export const PipelineToolbar = () => (
  /* Absolute-positioned pill floating over the canvas */
  <div style={{
    position:      'absolute',
    top:           20,
    left:          '50%',
    transform:     'translateX(-50%)',
    zIndex:        100,
    display:       'flex',
    alignItems:    'center',
    gap:           8,
    padding:       '10px 16px',
    background:    'rgba(13, 17, 23, 0.8)',
    border:        '1px solid #21262d',
    borderRadius:  999,
    backdropFilter:'blur(16px)',
    boxShadow:     '0 8px 32px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.03)',
    flexWrap:      'nowrap',
    overflowX:     'auto',
    WebkitBackdropFilter: 'blur(16px)',
  }}>
    {/* Branding dot */}
    <div style={{
      width: 6, height: 6,
      borderRadius: '50%',
      background: '#8b949e',
      boxShadow: '0 0 4px #8b949e',
      flexShrink: 0,
      marginRight: 4,
    }} />

    {/* Divider */}
    <div style={{ width: 1, height: 24, background: '#21262d', flexShrink: 0, marginRight: 4 }} />

    {NODE_TYPES.map(({ type, label, icon, color }) => (
      <DraggableNode key={type} type={type} label={label} icon={icon} color={color} />
    ))}
  </div>
);
