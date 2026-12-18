import { useState } from 'react';
import { Copy, Check, RefreshCw } from 'lucide-react';
import Modal from '../common/Modal';

export default function ShareModal({ open, onClose, inviteToken, canManage, onRegenerate }) {
  const [copied, setCopied] = useState(false);
  const link = `${window.location.origin}/join/${inviteToken}`;

  const copy = async () => {
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <Modal open={open} onClose={onClose} title="Share workspace">
      <p className="text-body-sm text-muted mb-3">Anyone with this link can join as an Editor after signing in.</p>
      <div className="flex gap-2">
        <input readOnly value={link} aria-label="Invite link" className="input font-code text-code-sm" onFocus={(e) => e.target.select()} />
        <button type="button" onClick={copy} className="btn-primary shrink-0">{copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}{copied ? 'Copied' : 'Copy'}</button>
      </div>
      {canManage && (
        <button type="button" onClick={onRegenerate} className="btn text-muted hover:text-on mt-3 px-0">
          <RefreshCw className="w-3.5 h-3.5" />Generate a new link (old link stops working)
        </button>
      )}
    </Modal>
  );
}
