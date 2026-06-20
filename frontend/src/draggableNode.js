// draggableNode.js — Styled draggable node button for the toolbar

export const DraggableNode = ({ type, label, icon }) => {
  const onDragStart = (event, nodeType) => {
    event.target.style.cursor = 'grabbing';
    event.dataTransfer.setData(
      'application/reactflow',
      JSON.stringify({ nodeType })
    );
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div
      className={`node-btn ${type}`}
      draggable
      onDragStart={(e) => onDragStart(e, type)}
      onDragEnd={(e)   => (e.target.style.cursor = 'grab')}
      title={`Drag to add ${label} node`}
    >
      <span className="node-btn-icon" style={{ color: '#8b949e' }}>
        {icon}
      </span>
      <span className="node-btn-label">
        {label}
      </span>
    </div>
  );
};