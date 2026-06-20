// textNode.js
// Part 1: Uses BaseNode abstraction
// Part 3: Dynamic width/height + {{variable}} → Target Handle detection

import { useState, useEffect, useRef, useCallback } from 'react';
import { Handle, Position } from 'reactflow';
import { BaseNode } from './BaseNode';
import { useStore } from '../store';

/* ── Design tokens ── */
const TOKEN = {
  handleIn:  '#58a6ff',
  border:    '#21262d',
  bodyText:  '#f0f6fc',
  labelText: '#8b949e',
  inputBg:   '#0d1117',
  accent:    '#f59e0b',
};

/* Handle dot style */
const makeHandleStyle = (color) => ({
  width: 8,
  height: 8,
  background: color,
  border: '1px solid #161b22',
  borderRadius: '50%',
  transition: 'transform 0.2s',
});

/* Valid JS identifier regex inside {{ … }} — allows spaces around name */
const VAR_REGEX = /\{\{\s*([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\}\}/g;

/* Deduplicated list of variable names found in text */
const extractVars = (text) => {
  const found = [];
  const seen  = new Set();
  let match;
  VAR_REGEX.lastIndex = 0;                  // reset stateful regex
  while ((match = VAR_REGEX.exec(text)) !== null) {
    if (!seen.has(match[1])) {
      seen.add(match[1]);
      found.push(match[1]);
    }
  }
  return found;
};

/* Measure the pixel width needed for the longest line in the textarea */
const measureTextWidth = (text, font = '12px Inter, sans-serif') => {
  if (!measureTextWidth._canvas) {
    measureTextWidth._canvas = document.createElement('canvas');
  }
  const ctx = measureTextWidth._canvas.getContext('2d');
  ctx.font = font;
  const longest = text.split('\n').reduce((max, line) => {
    const w = ctx.measureText(line).width;
    return w > max ? w : max;
  }, 0);
  return longest;
};

export const TextNode = ({ id, data }) => {
  const [text, setText]     = useState(data?.text || '{{input}}');
  const [vars, setVars]     = useState(() => extractVars(data?.text || '{{input}}'));
  const [width, setWidth]   = useState(220);   // px — controlled card width
  const [height, setHeight] = useState(150);   // px — controlled card height
  const textareaRef         = useRef(null);

  const updateNodeField = useStore((state) => state.updateNodeField);
  const pruneEdges      = useStore((state) => state.pruneEdges);

  /* Recalculate dimensions and extract variables whenever text changes */
  const recalculate = useCallback((val) => {
    // 1. Extract {{variables}}
    const newVars = extractVars(val);
    setVars(newVars);

    // Sync content to store
    updateNodeField(id, 'text', val);

    // Prune invalid edges connected to removed handles
    const validHandles = newVars.map(v => `${id}-${v}`);
    pruneEdges(id, validHandles);

    // 2. Measure width: longest line width + horizontal padding
    const textPx    = measureTextWidth(val);
    const newWidth  = Math.min(Math.max(textPx + 40, 220), 600);

    // 3. Measure height dynamically using scrollHeight to support wrapping
    let newHeight = 150;
    if (textareaRef.current) {
      const initialHeight = textareaRef.current.style.height;
      textareaRef.current.style.height = 'auto'; // Reset to auto to read true scroll height
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = initialHeight; // Restore
      newHeight = Math.min(Math.max(scrollHeight + 100, 150), 500);
    } else {
      const lines = val.split('\n').length;
      newHeight = Math.min(Math.max(lines * 20 + 120, 150), 500);
    }

    setWidth(newWidth);
    setHeight(newHeight);
  }, [id, updateNodeField, pruneEdges]);

  /* Run on mount to set initial dimensions and sync to store */
  useEffect(() => {
    recalculate(text);
  }, []); // eslint-disable-line

  const handleChange = (e) => {
    const val = e.target.value;
    setText(val);
    recalculate(val);
  };

  /* Evenly distribute variable handles along the left side */
  const handleTopPct = (i) => ((i + 1) / (vars.length + 1)) * 100;

  return (
    <BaseNode
      id={id}
      title="Text"
      color={TOKEN.accent}
      outputs={[{ id: 'output', label: 'text' }]}
      width={width}
      height={height}
      inputs={[]}   // we render variable handles manually below
    >

      {/* ── Dynamic variable handles (left side) ── */}
      {vars.map((varName, i) => (
        <div key={varName}>
          <Handle
            type="target"
            position={Position.Left}
            id={`${id}-${varName}`}
            style={{
              ...makeHandleStyle(TOKEN.handleIn),
              top: `${handleTopPct(i)}%`,
            }}
          />
          {/* Variable name label — floated OUTSIDE the node on the left */}
          <span style={{
            position:      'absolute',
            right:         'calc(100% + 8px)',
            top:           `${handleTopPct(i)}%`,
            transform:     'translateY(-50%)',
            fontSize:      9,
            fontWeight:    500,
            color:         TOKEN.handleIn,
            pointerEvents: 'none',
            userSelect:    'none',
            whiteSpace:    'nowrap',
          }}>
            {varName}
          </span>
        </div>
      ))}

      {/* ── Text field ── */}
      <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 11, color: TOKEN.labelText, fontWeight: 500, letterSpacing: '0.03em', flex: 1 }}>
        Text
        <textarea
          ref={textareaRef}
          value={text}
          onChange={handleChange}
          style={{
            background:  TOKEN.inputBg,
            border:      `1px solid ${TOKEN.border}`,
            borderRadius: 6,
            color:       TOKEN.bodyText,
            fontSize:    12,
            padding:     '5px 8px',
            outline:     'none',
            resize:      'none',
            lineHeight:  '20px',
            width:       '100%',
            boxSizing:   'border-box',
            fontFamily:  "'Inter', monospace",
            transition:  'border-color 0.2s',
            overflow:    'hidden',
            flex:        1,
          }}
          onFocus={(e) => {
            e.target.style.borderColor = '#3f4245ff';
            e.target.style.boxShadow = '0 0 0 1px #56585bff';
          }}
          onBlur={(e)  => {
            e.target.style.borderColor = TOKEN.border;
            e.target.style.boxShadow = 'none';
          }}
        />
      </label>

      {/* ── Hint row ── */}
      {vars.length > 0 && (
        <div style={{ fontSize: 9, color: '#8b949e', lineHeight: 1.4 }}>
          {vars.length} variable{vars.length > 1 ? 's' : ''} detected:{' '}
          {vars.map(v => (
            <span key={v} style={{ color: TOKEN.handleIn, marginRight: 4 }}>{`{{${v}}}`}</span>
          ))}
        </div>
      )}

    </BaseNode>
  );
};
