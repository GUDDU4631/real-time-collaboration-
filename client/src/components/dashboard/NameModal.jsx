import { useEffect, useState } from 'react';
import Modal from '../common/Modal';

export default function NameModal({ open, title, initial = '', submitLabel, onSubmit, onClose }) {
  const [name, setName] = useState(initial);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (open) setName(initial); }, [open, initial]);

  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    try { await onSubmit(name.trim()); } finally { setBusy(false); }
  };

  return (
    <Modal open={open} onClose={onClose} title={title}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <input autoFocus className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="payment-gateway-v2" aria-label="Workspace name" />
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
          <button type="submit" disabled={busy || !name.trim()} className="btn-primary">{submitLabel}</button>
        </div>
      </form>
    </Modal>
  );
}
