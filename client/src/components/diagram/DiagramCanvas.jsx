import { useMemo, useRef } from 'react';
import { ReactFlow, ReactFlowProvider, Background, MiniMap, Panel, useReactFlow, useStore } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { toPng } from 'html-to-image';
import { Download, Minus, Plus, Maximize } from 'lucide-react';
import CustomNode, { DiagramCtx, KINDS } from './CustomNode';
import useDiagramSync from '../../hooks/useDiagramSync';

const nodeTypes = { custom: CustomNode };

function Canvas({ ydoc, theme, canEdit, apiRef }) {
  const d = useDiagramSync(ydoc);
  const rf = useReactFlow();
  const zoom = useStore((s) => s.transform[2]);
  const wrapRef = useRef(null);
  const count = useRef(0);

  apiRef.current = { getSnapshot: d.getSnapshot, restore: d.restore };
  const ctx = useMemo(() => ({ rename: d.renameNode, canEdit }), [d.renameNode, canEdit]);

  const addAtCenter = (kind) => {
    const r = wrapRef.current.getBoundingClientRect();
    const jitter = (count.current++ % 5) * 24;
    d.addNode(kind, rf.screenToFlowPosition({ x: r.left + r.width / 2 + jitter - 70, y: r.top + r.height / 2 + jitter - 20 }));
  };
  const onDrop = (e) => {
    e.preventDefault();
    const kind = e.dataTransfer.getData('application/reactflow');
    if (kind && canEdit) d.addNode(kind, rf.screenToFlowPosition({ x: e.clientX, y: e.clientY }));
  };
  const exportPng = async () => {
    const url = await toPng(wrapRef.current, {
      backgroundColor: theme === 'dark' ? '#0B0F17' : '#F8FAFC',
      filter: (n) => !(n.classList?.contains('react-flow__minimap') || n.classList?.contains('react-flow__panel')),
    });
    const a = document.createElement('a');
    a.href = url; a.download = 'architecture-diagram.png'; a.click();
  };

  return (
    <DiagramCtx.Provider value={ctx}>
      <div className="p-2 border-b border-outline flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1" aria-label="Node palette">
          {Object.entries(KINDS).map(([kind, { icon: Icon }]) => (
            <button key={kind} type="button" disabled={!canEdit} draggable={canEdit}
              onDragStart={(e) => { e.dataTransfer.setData('application/reactflow', kind); e.dataTransfer.effectAllowed = 'move'; }}
              onClick={() => addAtCenter(kind)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-sm bg-surface border border-outline text-label-sm hover:border-indigo cursor-grab disabled:opacity-50 disabled:cursor-not-allowed">
              <Icon className="w-3 h-3 text-indigo" aria-hidden="true" />{kind}
            </button>
          ))}
        </div>
        <button type="button" onClick={exportPng} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-surface border border-outline text-label-sm hover:border-indigo">
          <Download className="w-3 h-3" />Export PNG
        </button>
      </div>

      <div ref={wrapRef} className="flex-1 min-h-0 relative">
        <ReactFlow
          nodes={d.nodes} edges={d.edges} nodeTypes={nodeTypes}
          onNodesChange={canEdit ? d.onNodesChange : undefined}
          onEdgesChange={canEdit ? d.onEdgesChange : undefined}
          onConnect={d.onConnect} onDrop={onDrop} onDragOver={(e) => e.preventDefault()}
          nodesDraggable={canEdit} nodesConnectable={canEdit} deleteKeyCode={canEdit ? ['Backspace', 'Delete'] : null}
          colorMode={theme} fitView minZoom={0.3} maxZoom={2}
        >
          <Background gap={16} />
          <MiniMap pannable zoomable className="!bg-surface-container !border !border-outline !rounded-lg" />
          <Panel position="bottom-left">
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-surface-container border border-outline text-on">
              <button type="button" aria-label="Zoom out" onClick={() => rf.zoomOut()} className="p-1 rounded-sm hover:bg-surface-high"><Minus className="w-3.5 h-3.5" /></button>
              <span className="px-1.5 font-code text-code-sm tabular-nums">{Math.round(zoom * 100)}%</span>
              <button type="button" aria-label="Zoom in" onClick={() => rf.zoomIn()} className="p-1 rounded-sm hover:bg-surface-high"><Plus className="w-3.5 h-3.5" /></button>
              <button type="button" aria-label="Fit view" onClick={() => rf.fitView({ duration: 200 })} className="p-1 rounded-sm hover:bg-surface-high"><Maximize className="w-3.5 h-3.5" /></button>
            </div>
          </Panel>
        </ReactFlow>
        {d.nodes.length === 0 && (
          <p className="absolute inset-0 flex items-center justify-center pointer-events-none text-muted text-body-sm">
            {canEdit ? 'Drag a node from the palette (or click one) to start your diagram.' : 'The diagram is empty.'}
          </p>
        )}
      </div>
    </DiagramCtx.Provider>
  );
}

export default function DiagramCanvas(props) {
  return <ReactFlowProvider><Canvas {...props} /></ReactFlowProvider>;
}
