import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';

export default function CommandPalette({ open, onClose, commands }) {
  const [q, setQ] = useState('');
  useEffect(() => { if (open) setQ(''); }, [open]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;

  const list = commands.filter((c) => c.label.toLowerCase().includes(q.toLowerCase()));
  const run = (c) => { onClose(); c.run(); };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 bg-black/50" onMouseDown={onClose}>
      <div role="dialog" aria-label="Command palette" onMouseDown={(e) => e.stopPropagation()} className="card w-full max-w-lg shadow-xl overflow-hidden">
        <div className="flex items-center gap-2 px-3 border-b border-outline">
          <Search className="w-4 h-4 text-muted" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && list[0] && run(list[0])}
            placeholder="Type a command…" aria-label="Command" className="flex-1 bg-transparent py-3 text-body-md focus:outline-none focus:ring-0" />
        </div>
        <ul className="max-h-72 overflow-y-auto p-1">
          {list.map((c) => (
            <li key={c.label}>
              <button type="button" onClick={() => run(c)} className="w-full flex items-center gap-2 px-3 py-2 rounded-sm text-body-sm hover:bg-surface-high text-left">
                <c.icon className="w-4 h-4 text-muted" />{c.label}
                {c.hint && <span className="ml-auto font-code text-code-sm text-muted">{c.hint}</span>}
              </button>
            </li>
          ))}
          {list.length === 0 && <li className="px-3 py-4 text-body-sm text-muted">No matching commands.</li>}
        </ul>
      </div>
    </div>
  );
}
