import { createContext, useContext, useState } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Layout, Server, Database, Globe, Zap, Layers } from 'lucide-react';

export const DiagramCtx = createContext({ rename: () => {}, canEdit: true });

export const KINDS = {
  Frontend: { icon: Layout, cls: 'bg-primary-container text-on-primary-container' },
  Backend: { icon: Server, cls: 'bg-success-container text-on-success-container' },
  Database: { icon: Database, cls: 'bg-primary-container text-on-primary-container' },
  API: { icon: Globe, cls: 'bg-warning-container text-on-warning-container' },
  Cache: { icon: Zap, cls: 'bg-success-container text-on-success-container' },
  Queue: { icon: Layers, cls: 'bg-warning-container text-on-warning-container' },
};

export default function CustomNode({ id, data, selected }) {
  const { rename, canEdit } = useContext(DiagramCtx);
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(data.label);
  const k = KINDS[data.kind] || KINDS.API;
  const Icon = k.icon;

  const commit = () => {
    setEditing(false);
    if (val.trim() && val !== data.label) rename(id, val.trim());
    else setVal(data.label);
  };

  return (
    <div className={`rounded-lg bg-surface-container border p-3 flex items-center gap-2 shadow-sm min-w-[150px] ${selected ? 'border-indigo' : 'border-outline'}`}>
      <Handle type="target" position={Position.Left} />
      <span className={`w-8 h-8 rounded-sm flex items-center justify-center shrink-0 ${k.cls}`}><Icon className="w-4 h-4" aria-hidden="true" /></span>
      <div className="min-w-0" onDoubleClick={() => canEdit && (setVal(data.label), setEditing(true))}>
        {editing ? (
          <input autoFocus value={val} onChange={(e) => setVal(e.target.value)} onBlur={commit}
            onKeyDown={(e) => e.key === 'Enter' && commit()} className="nodrag w-28 bg-surface border border-indigo rounded-sm px-1 text-label-sm" />
        ) : (
          <p className="text-label-sm truncate max-w-[140px]" title="Double-click to rename">{data.label}</p>
        )}
        <p className="font-code text-code-sm text-muted">{data.kind}</p>
      </div>
      <Handle type="source" position={Position.Right} />
    </div>
  );
}
