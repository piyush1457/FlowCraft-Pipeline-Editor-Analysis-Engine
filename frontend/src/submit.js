// submit.js — Part 4: POST to /pipelines/parse, display styled result modal

import { useState } from 'react';
import { useStore } from './store';
import { shallow }  from 'zustand/shallow';

const selector = (state) => ({
  nodes: state.nodes,
  edges: state.edges,
});

/* ── Result Modal ── */
const ResultModal = ({ result, onClose }) => {
  const { num_nodes, num_edges, is_dag } = result;

  const statRow = (label, value, color) => (
    <div style={{
      display:        'flex',
      justifyContent: 'space-between',
      alignItems:     'center',
      padding:        '10px 0',
      borderBottom:   '1px solid #21262d',
    }}>
      <span style={{ fontSize: 13, color: '#8b949e', fontWeight: 500 }}>{label}</span>
      <span style={{ fontSize: 16, fontWeight: 700, color }}>{value}</span>
    </div>
  );

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Close Button in top right */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            background: 'none',
            border: 'none',
            color: '#8b949e',
            fontSize: '18px',
            cursor: 'pointer',
            transition: 'color 0.2s',
            outline: 'none',
            lineHeight: 1,
          }}
          onMouseEnter={(e) => (e.target.style.color = '#f0f6fc')}
          onMouseLeave={(e) => (e.target.style.color = '#8b949e')}
        >
          &times;
        </button>

        {/* Header */}
        <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 32, height: 32,
            borderRadius: 8,
            background: '#161b22',
            border: '1px solid #21262d',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16,
          }}>📊</div>
          <div>
            <h2 style={{ fontSize: 15, fontWeight: 700, color: '#f0f6fc', lineHeight: 1 }}>
              Pipeline Analysis
            </h2>
            <p style={{ fontSize: 11, color: '#8b949e', marginTop: 3 }}>
              FastAPI validation results
            </p>
          </div>
        </div>

        {/* Stats */}
        <div style={{ marginTop: 8 }}>
          {statRow('Nodes', num_nodes, '#f0f6fc')}
          {statRow('Edges', num_edges, '#f0f6fc')}
          <div style={{
            display:        'flex',
            justifyContent: 'space-between',
            alignItems:     'center',
            padding:        '10px 0',
          }}>
            <span style={{ fontSize: 13, color: '#8b949e', fontWeight: 500 }}>Valid DAG</span>
            <span style={{
              display:      'inline-flex',
              alignItems:   'center',
              gap:          6,
              fontSize:     12,
              fontWeight:   600,
              color:        is_dag ? '#34d399' : '#f87171',
              background:   is_dag ? 'rgba(52, 211, 153, 0.06)' : 'rgba(248, 113, 113, 0.06)',
              border:       `1px solid ${is_dag ? 'rgba(52, 211, 153, 0.15)' : 'rgba(248, 113, 113, 0.15)'}`,
              borderRadius: 999,
              padding:      '4px 10px',
            }}>
              {is_dag ? 'Yes' : 'No'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── Error Modal ── */
const ErrorModal = ({ message, onClose }) => (
  <div className="modal-overlay" onClick={onClose}>
    <div className="modal-card" onClick={(e) => e.stopPropagation()}>
      {/* Close Button in top right */}
      <button
        onClick={onClose}
        style={{
          position: 'absolute',
          top: '16px',
          right: '16px',
          background: 'none',
          border: 'none',
          color: '#8b949e',
          fontSize: '18px',
          cursor: 'pointer',
          transition: 'color 0.2s',
          outline: 'none',
          lineHeight: 1,
        }}
        onMouseEnter={(e) => (e.target.style.color = '#f0f6fc')}
        onMouseLeave={(e) => (e.target.style.color = '#8b949e')}
      >
        &times;
      </button>
      <div style={{ textAlign: 'center', padding: '10px 0' }}>
        <div style={{ fontSize: 32, marginBottom: 12 }}>⚠️</div>
        <h2 style={{ fontSize: 16, fontWeight: 700, color:'#ab1f1fff', marginBottom: 8 }}>
          Request Failed
        </h2>
        <p style={{ fontSize: 13, color: '#8b949e', lineHeight: 1.5 }}>
          {message}
        </p>
      </div>
    </div>
  </div>
);

/* ── Submit Button ── */
export const SubmitButton = () => {
  const { nodes, edges } = useStore(selector, shallow);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleSubmit = async () => {
    if (nodes.length === 0) {
      setError('Your pipeline is empty. Add at least one node before submitting.');
      return;
    }

    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const res = await fetch('http://127.0.0.1:8000/pipelines/parse', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ nodes, edges }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Server returned ${res.status}: ${text}`);
      }

      const data = await res.json();
      alert(`Pipeline Analysis Summary:\nNodes: ${data.num_nodes}\nEdges: ${data.num_edges}\nIs DAG: ${data.is_dag ? 'Yes' : 'No'}`);
      setResult(data);
    } catch (err) {
      setError(
        err.message.includes('Failed to fetch')
          ? 'Could not reach the backend. Make sure uvicorn is running on port 8000.'
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div style={{
        position: 'fixed',
        bottom: '24px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 999,
      }}>
        <button
          id="pipeline-submit-btn"
          className="submit-btn"
          onClick={handleSubmit}
          disabled={loading}
          title="Analyse pipeline structure"
        >
          {loading ? (
            <>
              <span style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>⟳</span>
              Analysing…
            </>
          ) : (
            <>
              <span>▶</span>
              Run Pipeline Analysis
            </>
          )}
        </button>
      </div>

      {/* Inline spin animation */}
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>

      {result && <ResultModal result={result} onClose={() => setResult(null)} />}
      {error  && <ErrorModal  message={error} onClose={() => setError(null)}  />}
    </>
  );
};
