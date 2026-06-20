// BaseNode.js
// Universal wrapper for all pipeline nodes.
// Accepts: title, inputs (left handles), outputs (right handles), children (fields), and optional style overrides.

import { Handle, Position } from 'reactflow';
import { useStore } from '../store';

/* ─── Design tokens (mirrored from index.css variables) ─── */
const TOKEN = {
  bg:        'rgba(13, 17, 23, 0.85)',
  border:    '#21262d',
  titleText: '#f0f6fc',
  bodyText:  '#8b949e',
  accent:    '#21262d',
  handleIn:  '#58a6ff',  // tactical blue — target / input
  handleOut: '#34d399',  // soft green — source / output
  radius:    '12px',
};

/* ─── Shared handle dot style ─── */
const makeHandleStyle = (color) => ({
  width: 8,
  height: 8,
  background: color,
  border: '1px solid #161b22',
  borderRadius: '50%',
  transition: 'transform 0.2s',
});

/**
 * BaseNode
 *
 * Props:
 *  - id          {string}  Node ID from React Flow
 *  - title       {string}  Header label
 *  - color       {string}  Optional accent color for the title bar (defaults to violet)
 *  - inputs      {Array}   [{ id, label?, style? }] — left-side target handles
 *  - outputs     {Array}   [{ id, label? }]          — right-side source handles
 *  - minWidth    {number}  Minimum card width in px   (default 220)
 *  - minHeight   {number}  Minimum card height in px  (default 100)
 *  - width       {number}  Controlled width (for dynamic nodes like TextNode)
 *  - height      {number}  Controlled height
 *  - children    {node}    Form fields rendered in the body
 */
export const BaseNode = ({
  id,
  title,
  color,
  inputs = [],
  outputs = [],
  minWidth = 220,
  minHeight = 100,
  width,
  height,
  children,
}) => {
  const deleteNode = useStore((state) => state.deleteNode);

  /* Evenly distribute handles along the edge */
  const inputTopPct  = (i) => ((i + 1) / (inputs.length  + 1)) * 100;
  const outputTopPct = (i) => ((i + 1) / (outputs.length + 1)) * 100;

  const cardStyle = {
    position:        'relative',
    minWidth:        `${minWidth}px`,
    minHeight:       `${minHeight}px`,
    width:           width  ? `${width}px`  : undefined,
    height:          height ? `${height}px` : undefined,
    '--node-color':  color || '#8b949e',
    fontFamily:      "'Inter', sans-serif",
    overflow:        'visible',
    cursor:          'default',
    display:         'flex',
    flexDirection:   'column',
  };

  const titleBarStyle = {
    background:   'rgba(255, 255, 255, 0.03)',
    borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
    borderRadius: `${TOKEN.radius} ${TOKEN.radius} 0 0`,
    padding:      '10px 14px 8px',
    display:      'flex',
    alignItems:   'center',
    gap:          '8px',
  };

  const titleDotStyle = {
    width:        6,
    height:       6,
    borderRadius: '50%',
    background:   'var(--node-color)',
    boxShadow:    '0 0 8px var(--node-color)',
    flexShrink:   0,
  };

  const bodyStyle = {
    padding:   '10px 14px 12px',
    display:   'flex',
    flexDirection: 'column',
    gap:       '8px',
    flex:      1,
  };

  return (
    <div className="base-node" style={cardStyle}>

      {/* ── Left-side target handles (inputs) ── */}
      {inputs.map((inp, i) => (
        <div key={inp.id}>
          <Handle
            type="target"
            position={Position.Left}
            id={`${id}-${inp.id}`}
            style={{ ...makeHandleStyle(TOKEN.handleIn), top: `${inputTopPct(i)}%`, ...(inp.style || {}) }}
          />
          {/* Label positioned OUTSIDE the card on the left */}
          {inp.label && (
            <span style={{
              position:  'absolute',
              right:     'calc(100% + 8px)',
              top:       `${inputTopPct(i)}%`,
              transform: 'translateY(-50%)',
              fontSize:  9,
              fontWeight: 500,
              color:     TOKEN.handleIn,
              pointerEvents: 'none',
              userSelect: 'none',
              whiteSpace: 'nowrap',
            }}>
              {inp.label}
            </span>
          )}
        </div>
      ))}

      {/* ── Title bar ── */}
      <div style={titleBarStyle}>
        <div style={titleDotStyle} />
        <span style={{ fontSize: 12, fontWeight: 600, color: TOKEN.titleText, letterSpacing: '0.04em', textTransform: 'uppercase', marginRight: 12 }}>
          {title}
        </span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            deleteNode(id);
          }}
          style={{
            marginLeft: 'auto',
            background: 'none',
            border: 'none',
            color: '#8b949e',
            fontSize: '14px',
            cursor: 'pointer',
            padding: '2px 4px',
            lineHeight: 1,
            transition: 'color 0.2s',
            outline: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onMouseEnter={(e) => (e.target.style.color = '#f87171')}
          onMouseLeave={(e) => (e.target.style.color = '#8b949e')}
          title="Delete Node"
        >
          &times;
        </button>
      </div>

      {/* ── Body / fields ── */}
      <div style={bodyStyle}>
        {children}
      </div>

      {/* ── Right-side source handles (outputs) ── */}
      {outputs.map((out, i) => (
        <div key={out.id}>
          <Handle
            type="source"
            position={Position.Right}
            id={`${id}-${out.id}`}
            style={{ ...makeHandleStyle(TOKEN.handleOut), top: `${outputTopPct(i)}%` }}
          />
          {/* Label positioned OUTSIDE the card on the right */}
          {out.label && (
            <span style={{
              position:  'absolute',
              left:      'calc(100% + 8px)',
              top:       `${outputTopPct(i)}%`,
              transform: 'translateY(-50%)',
              fontSize:  9,
              fontWeight: 500,
              color:     TOKEN.handleOut,
              pointerEvents: 'none',
              userSelect: 'none',
              whiteSpace: 'nowrap',
            }}>
              {out.label}
            </span>
          )}
        </div>
      ))}

    </div>
  );
};

/* ─── Shared field sub-components used by all nodes ─── */

const labelStyle = {
  display:    'flex',
  flexDirection: 'column',
  gap:        4,
  fontSize:   11,
  color:      '#8b949e',
  fontWeight: 500,
  letterSpacing: '0.03em',
};

const inputBase = {
  background:  'rgba(0, 0, 0, 0.3)',
  border:      '1px solid rgba(255, 255, 255, 0.08)',
  borderRadius: 6,
  color:       '#f0f6fc',
  fontSize:    12,
  padding:     '6px 10px',
  outline:     'none',
  width:       '100%',
  boxSizing:   'border-box',
  fontFamily:  "'Inter', sans-serif",
  transition:  'border-color 0.25s, box-shadow 0.25s',
};

export const NodeField = ({ label, children }) => (
  <label style={labelStyle}>
    {label}
    {children}
  </label>
);

export const NodeInput = (props) => (
  <input style={inputBase} {...props} />
);

export const NodeTextarea = (props) => (
  <textarea
    style={{ ...inputBase, resize: 'none', lineHeight: 1.5, minHeight: 56 }}
    {...props}
  />
);

export const NodeSelect = ({ options = [], ...props }) => (
  <select style={{ ...inputBase, cursor: 'pointer' }} {...props}>
    {options.map((o) => (
      <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>
    ))}
  </select>
);
