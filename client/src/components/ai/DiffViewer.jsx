export default function DiffViewer({ name, diff }) {
  const lines = diff.split('\n').filter((l, i, a) => !(i === a.length - 1 && l === ''));
  const cls = (l) =>
    l.startsWith('+') ? 'bg-success-container text-on-success-container'
    : l.startsWith('-') ? 'bg-error-container text-on-error-container'
    : l.startsWith('@@') ? 'text-muted' : 'text-muted';
  return (
    <div className="panel-card overflow-hidden">
      <div className="px-2.5 py-1.5 border-b border-outline font-code text-code-sm text-muted">{name} diff</div>
      <div className="p-2 font-code text-code-sm flex flex-col gap-0.5 max-h-64 overflow-auto">
        {lines.map((l, i) => <div key={i} className={`px-1.5 py-0.5 rounded-sm whitespace-pre-wrap break-all ${cls(l)}`}>{l || ' '}</div>)}
      </div>
    </div>
  );
}
