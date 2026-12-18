import { colorFor } from '../../utils/colors';

const ROLE = {
  owner: 'bg-primary-container text-on-primary-container',
  editor: 'bg-success-container text-on-success-container',
  viewer: 'bg-surface-high text-muted',
};

export default function CollaboratorList({ members = [], presence = [] }) {
  const online = new Set(presence.map((p) => p.id));
  const sorted = [...members].sort((a, b) => online.has(b.user?._id) - online.has(a.user?._id));
  return (
    <div className="p-3 flex flex-col gap-2">
      {sorted.map(({ user, role }) => user && (
        <div key={user._id} className="flex items-center justify-between p-2 rounded-lg bg-surface border border-outline">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: online.has(user._id) ? colorFor(user._id) : 'transparent', border: online.has(user._id) ? 0 : '1px solid rgb(var(--muted))' }} />
            <div className="min-w-0">
              <p className="text-label-lg truncate">{user.name}</p>
              <p className="text-body-sm text-muted">{online.has(user._id) ? 'Online' : 'Offline'}</p>
            </div>
          </div>
          <span className={`chip capitalize ${ROLE[role]}`}>{role}</span>
        </div>
      ))}
    </div>
  );
}
