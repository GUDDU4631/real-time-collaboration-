import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MoreHorizontal, Pencil, Link2, Trash2 } from 'lucide-react';
import { AvatarStack } from '../common/Avatar';
import { timeAgo } from '../../utils/colors';

const RECENT_MS = 15 * 60 * 1000;

export default function WorkspaceCard({ ws, userId, onRename, onDelete, onCopy }) {
  const [menu, setMenu] = useState(false);
  const isOwner = ws.owner === userId || ws.members.some((m) => m.user?._id === userId && m.role === 'owner');
  const active = Date.now() - new Date(ws.updatedAt) < RECENT_MS;
  const members = ws.members.filter((m) => m.user).map((m) => ({ id: m.user._id, name: m.user.name }));
  const item = 'w-full flex items-center gap-2 px-3 py-2 text-body-sm hover:bg-surface-high text-left';

  return (
    <article className="card p-4 flex flex-col gap-4 hover:border-indigo transition-colors duration-150">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-title-md font-code truncate">{ws.name}</h2>
          <p className="text-body-sm text-muted tabular-nums">Edited {timeAgo(ws.updatedAt)}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className={`chip ${active ? 'bg-success-container text-on-success-container' : 'bg-surface-high text-muted'}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-success' : 'bg-muted'}`} />
            {active ? 'Active' : 'Idle'}
          </span>
          <div className="relative">
            <button type="button" aria-label="Workspace menu" aria-expanded={menu} onClick={() => setMenu((m) => !m)} className="btn-icon w-7 h-7 border-transparent">
              <MoreHorizontal className="w-4 h-4" />
            </button>
            {menu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenu(false)} />
                <div className="absolute right-0 mt-1 w-48 z-20 rounded-lg bg-surface-container border border-outline shadow-lg overflow-hidden">
                  <button className={item} onClick={() => { setMenu(false); onCopy(ws); }}><Link2 className="w-4 h-4" />Copy invite link</button>
                  <button className={item} onClick={() => { setMenu(false); onRename(ws); }}><Pencil className="w-4 h-4" />Rename</button>
                  {isOwner && <button className={`${item} text-error`} onClick={() => { setMenu(false); onDelete(ws); }}><Trash2 className="w-4 h-4" />Delete</button>}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between mt-auto">
        <div className="flex items-center gap-2">
          <AvatarStack users={members} max={4} size={26} />
          <span className="text-body-sm text-muted">{members.length} member{members.length !== 1 && 's'}</span>
        </div>
        <Link to={`/workspace/${ws._id}`} className="btn-ghost py-1">Open</Link>
      </div>
    </article>
  );
}
