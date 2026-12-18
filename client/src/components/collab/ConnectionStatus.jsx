const MAP = {
  connected: ['Connected', 'bg-success', 'bg-success-container text-on-success-container'],
  connecting: ['Reconnecting', 'bg-warning', 'bg-warning-container text-on-warning-container'],
  disconnected: ['Offline', 'bg-error', 'bg-error-container text-on-error-container'],
};

export default function ConnectionStatus({ status }) {
  const [label, dot, cls] = MAP[status] || MAP.connecting;
  return (
    <span role="status" className={`hidden sm:inline-flex chip ${cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />{label}
    </span>
  );
}
