import { useState } from 'react';
import { FileCode, FilePlus, Pencil, Trash2 } from 'lucide-react';

export default function FileTree({ files, activeId, canEdit, onSelect, onCreate, onRename, onDelete }) {
  const [editing, setEditing] = useState(null); // 'new' | fileId
  const [value, setValue] = useState('');

  const start = (mode, initial = '') => { setEditing(mode); setValue(initial); };
  const commit = async () => {
    const name = value.trim();
    const mode = editing;
    setEditing(null);
    if (!name) return;
    if (mode === 'new') await onCreate(name);
    else await onRename(mode, name);
  };
  const keys = (e) => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') setEditing(null); };
  const active = files.find((f) => f._id === activeId);
  const tool = 'p-1 rounded-sm text-muted hover:text-on hover:bg-surface-high disabled:opacity-40 disabled:pointer-events-none';

  const input = (
    <input autoFocus value={value} onChange={(e) => setValue(e.target.value)} onBlur={commit} onKeyDown={keys} aria-label="File name"
      className="w-full bg-surface border border-indigo rounded-sm px-2 py-1 font-code text-code-sm" />
  );

  return (
    <>
      <div className="px-3 py-2 flex items-center justify-between">
        <span className="text-label-sm text-muted uppercase">Explorer</span>
        <div className="flex items-center gap-1">
          <button type="button" aria-label="Create new file" disabled={!canEdit} onClick={() => start('new')} className={tool}><FilePlus className="w-3.5 h-3.5" /></button>
          <button type="button" aria-label="Rename selected file" disabled={!canEdit || !active} onClick={() => start(active._id, active.name)} className={tool}><Pencil className="w-3.5 h-3.5" /></button>
          <button type="button" aria-label="Delete selected file" disabled={!canEdit || !active} onClick={() => window.confirm(`Delete ${active.name}?`) && onDelete(active._id)} className={`${tool} hover:text-error`}><Trash2 className="w-3.5 h-3.5" /></button>
        </div>
      </div>
      <ul className="px-2 pb-3 flex flex-col gap-0.5 font-code text-code-sm overflow-y-auto">
        {files.map((f) => (
          <li key={f._id}>
            {editing === f._id ? input : (
              <button type="button" onClick={() => onSelect(f._id)}
                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-sm text-left ${f._id === activeId ? 'bg-primary-container text-on-primary-container' : 'text-muted hover:bg-surface-high hover:text-on'}`}>
                <FileCode className="w-3.5 h-3.5 shrink-0" aria-hidden="true" /><span className="truncate">{f.name}</span>
              </button>
            )}
          </li>
        ))}
        {editing === 'new' && <li>{input}</li>}
        {files.length === 0 && editing !== 'new' && <li className="px-2.5 py-2 text-muted font-sans text-body-sm">No files yet.</li>}
      </ul>
    </>
  );
}
