import { colorFor, initials } from '../../utils/colors';

export function Avatar({ name, id, size = 28, className = '' }) {
  return (
    <span
      title={name}
      style={{ width: size, height: size, backgroundColor: colorFor(id || name), fontSize: size < 32 ? 11 : 14 }}
      className={`rounded-full text-white font-medium flex items-center justify-center shrink-0 ${className}`}
    >
      {initials(name)}
    </span>
  );
}

export function AvatarStack({ users = [], max = 4, size = 28, ring = 'ring-surface-container' }) {
  const shown = users.slice(0, max);
  const extra = users.length - shown.length;
  return (
    <div className="flex -space-x-2" aria-label="Collaborators">
      {shown.map((u) => (
        <Avatar key={u.id} name={u.name} id={u.id} size={size} className={`ring-2 ${ring}`} />
      ))}
      {extra > 0 && (
        <span style={{ width: size, height: size }} className={`rounded-full bg-surface-high text-muted text-label-sm flex items-center justify-center ring-2 ${ring}`}>
          +{extra}
        </span>
      )}
    </div>
  );
}
