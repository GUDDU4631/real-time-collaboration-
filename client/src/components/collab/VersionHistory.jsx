import { useCallback, useEffect, useState } from 'react';
import { Save, RotateCcw } from 'lucide-react';
import { timeAgo } from '../../utils/colors';
import { useToast } from '../../context/ToastContext';
import { errMsg } from '../../services/api';
import {
  listFileVersions, getFileVersion, listDiagramVersions, getDiagramVersion, saveDiagramVersion,
} from '../../services/workspaceService';

export default function VersionHistory({ workspaceId, file, editorApi, diagramApi, canEdit, refreshKey, onSaveCode }) {
  const toast = useToast();
  const [kind, setKind] = useState('code');
  const [versions, setVersions] = useState(null);
  const [label, setLabel] = useState('');

  const load = useCallback(() => {
    setVersions(null);
    const req = kind === 'code' ? (file ? listFileVersions(workspaceId, file._id) : Promise.resolve([])) : listDiagramVersions(workspaceId);
    req.then(setVersions).catch((e) => { setVersions([]); toast(errMsg(e), 'error'); });
  }, [kind, workspaceId, file, toast]);
  useEffect(() => { load(); }, [load, refreshKey]);

  const save = async () => {
    try {
      if (kind === 'code') await onSaveCode(label.trim());
      else {
        const snap = diagramApi.current?.getSnapshot();
        await saveDiagramVersion(workspaceId, snap.nodes, snap.edges, label.trim());
        toast('Diagram version saved');
      }
      setLabel('');
      load();
    } catch (e) { toast(errMsg(e), 'error'); }
  };

  const restore = async (v) => {
    if (!window.confirm('Replace the current content with this version?')) return;
    try {
      if (kind === 'code') editorApi.current?.setText((await getFileVersion(workspaceId, v._id)).content);
      else diagramApi.current?.restore(await getDiagramVersion(workspaceId, v._id));
      toast('Version restored');
    } catch (e) { toast(errMsg(e), 'error'); }
  };

  return (
    <div className="p-3 flex flex-col gap-2 overflow-y-auto">
      <div className="grid grid-cols-2 p-1 gap-1 rounded-lg bg-surface-high border border-outline">
        {['code', 'diagram'].map((k) => (
          <button key={k} type="button" onClick={() => setKind(k)} className={`py-1 rounded-sm text-label-sm capitalize ${kind === k ? 'bg-surface-container shadow-sm' : 'text-muted hover:text-on'}`}>{k}</button>
        ))}
      </div>
      {canEdit && (
        <div className="flex gap-2">
          <input value={label} onChange={(e) => setLabel(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()} placeholder="Version label (optional)" aria-label="Version label" className="input py-1.5 text-body-sm" />
          <button type="button" onClick={save} className="btn-primary shrink-0" aria-label="Save version"><Save className="w-3.5 h-3.5" /></button>
        </div>
      )}
      {versions === null && [0, 1].map((i) => <div key={i} className="panel-card h-14 animate-pulse" />)}
      {versions?.length === 0 && <p className="text-body-sm text-muted">No saved versions yet.</p>}
      {versions?.map((v, i) => (
        <div key={v._id} className="panel-card p-2 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-label-lg tabular-nums truncate">v{versions.length - i}{v.label ? ` · ${v.label}` : ''}</p>
            <p className="text-body-sm text-muted tabular-nums">{v.author?.name || 'Unknown'} · {timeAgo(v.createdAt)}</p>
          </div>
          {canEdit && <button type="button" onClick={() => restore(v)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border border-outline text-label-sm hover:border-indigo"><RotateCcw className="w-3 h-3" />Restore</button>}
        </div>
      ))}
    </div>
  );
}
