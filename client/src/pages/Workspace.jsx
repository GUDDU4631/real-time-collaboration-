import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Boxes, Command, Share2, PanelRight, Code2, Workflow, Columns2, X, Loader2,
  FilePlus, Save, Sun, Moon, LayoutDashboard, Sparkles,
} from 'lucide-react';
import ThemeToggle from '../components/common/ThemeToggle';
import { AvatarStack } from '../components/common/Avatar';
import ConnectionStatus from '../components/collab/ConnectionStatus';
import CollaboratorList from '../components/collab/CollaboratorList';
import VersionHistory from '../components/collab/VersionHistory';
import ShareModal from '../components/collab/ShareModal';
import CommandPalette from '../components/collab/CommandPalette';
import FileTree from '../components/editor/FileTree';
import CodeEditor from '../components/editor/CodeEditor';
import DiagramCanvas from '../components/diagram/DiagramCanvas';
import AIPanel from '../components/ai/AIPanel';
import useYDoc from '../hooks/useYDoc';
import usePresence from '../hooks/usePresence';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { errMsg } from '../services/api';
import * as svc from '../services/workspaceService';
import { LANGUAGES, languageFromName } from '../utils/colors';
import NotFound from './NotFound';

const MODES = [['code', 'Code', Code2], ['split', 'Split', Columns2], ['diagram', 'Diagram', Workflow]];
const RTABS = [['ai', 'AI Explain'], ['collab', 'Collaborators'], ['history', 'History']];

export default function Workspace() {
  const { id } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const { theme, toggle: toggleTheme } = useTheme();
  const toast = useToast();

  const [ws, setWs] = useState(null);
  const [name, setName] = useState('');
  const [files, setFiles] = useState([]);
  const [error, setError] = useState(null);
  const [activeId, setActiveId] = useState(null);
  const [openIds, setOpenIds] = useState([]);
  const [mode, setMode] = useState('split');
  const [ratio, setRatio] = useState(50);
  const [panelOpen, setPanelOpen] = useState(true);
  const [rtab, setRtab] = useState('ai');
  const [shareOpen, setShareOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [historyTick, setHistoryTick] = useState(0);

  const editorApi = useRef(null);
  const diagramApi = useRef(null);
  const centerRef = useRef(null);

  // Shared diagram doc: drives the diagram, connection badge and presence
  const diagram = useYDoc(id, 'diagram');
  const presence = usePresence(diagram.provider);

  const canEdit = ws?.myRole !== 'viewer';
  const activeFile = files.find((f) => f._id === activeId) || null;

  // ----- load workspace + files -----
  useEffect(() => {
    setWs(null); setError(null);
    Promise.all([svc.getWorkspace(id), svc.listFiles(id)])
      .then(([w, f]) => {
        setWs(w); setName(w.name); setFiles(f);
        if (f[0]) { setActiveId(f[0]._id); setOpenIds([f[0]._id]); }
      })
      .catch((e) => setError(e.response?.status === 403 ? 403 : 404));
  }, [id]);

  // ----- toasts when others join / leave -----
  const prevIds = useRef(null);
  useEffect(() => {
    const ids = new Set(presence.map((p) => p.id));
    if (prevIds.current) {
      presence.forEach((p) => !prevIds.current.has(p.id) && p.id !== user._id && toast(`${p.name} joined the workspace`, 'info'));
      prevIds.current.forEach((pid) => { if (!ids.has(pid)) toast('A collaborator left the workspace', 'info'); });
    }
    prevIds.current = ids;
  }, [presence, user._id, toast]);

  // ----- file actions -----
  const selectFile = (fid) => { setActiveId(fid); setOpenIds((o) => (o.includes(fid) ? o : [...o, fid])); };
  const closeTab = (fid) => {
    const rest = openIds.filter((x) => x !== fid);
    setOpenIds(rest);
    if (fid === activeId) setActiveId(rest[rest.length - 1] || null);
  };
  const run = (fn) => async (...a) => { try { return await fn(...a); } catch (e) { toast(errMsg(e), 'error'); } };

  const createFile = run(async (fname) => {
    const f = await svc.createFile(id, fname, languageFromName(fname));
    setFiles((l) => [...l, f]);
    selectFile(f._id);
  });
  const renameFile = run(async (fid, fname) => {
    const f = await svc.updateFile(id, fid, { name: fname, language: languageFromName(fname) });
    setFiles((l) => l.map((x) => (x._id === fid ? f : x)));
  });
  const deleteFile = run(async (fid) => {
    await svc.deleteFile(id, fid);
    setFiles((l) => l.filter((x) => x._id !== fid));
    closeTab(fid);
  });
  const changeLanguage = run(async (language) => {
    const f = await svc.updateFile(id, activeFile._id, { language });
    setFiles((l) => l.map((x) => (x._id === f._id ? f : x)));
  });
  const renameWorkspace = run(async () => {
    const n = name.trim();
    if (!n) return setName(ws.name);
    if (n !== ws.name) { await svc.renameWorkspace(id, n); setWs((w) => ({ ...w, name: n })); toast('Workspace renamed'); }
  });
  const regenerate = run(async () => {
    const { inviteToken } = await svc.regenerateInvite(id);
    setWs((w) => ({ ...w, inviteToken }));
    toast('New invite link generated');
  });

  // ----- save version (Ctrl+S) -----
  const saveCodeVersion = useCallback(async (label = '') => {
    const content = editorApi.current?.getText();
    if (!activeFile || content == null) throw new Error('Open a file first');
    await svc.saveFileVersion(id, activeFile._id, content, label);
    setHistoryTick((t) => t + 1);
    toast('Version saved');
  }, [id, activeFile, toast]);

  useEffect(() => {
    const onKey = (e) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); canEdit && saveCodeVersion().catch((er) => toast(errMsg(er), 'error')); }
      if (mod && e.key.toLowerCase() === 'k') { e.preventDefault(); setCmdOpen(true); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [canEdit, saveCodeVersion, toast]);

  // ----- resizable split -----
  const startDrag = (e) => {
    e.preventDefault();
    const rect = centerRef.current.getBoundingClientRect();
    const move = (ev) => setRatio(Math.min(80, Math.max(20, ((ev.clientX - rect.left) / rect.width) * 100)));
    const up = () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up); };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
  };

  const commands = useMemo(() => [
    { label: 'New file', icon: FilePlus, run: () => canEdit && createFile(`untitled-${files.length + 1}.js`) },
    { label: 'Save version', icon: Save, hint: 'Ctrl+S', run: () => saveCodeVersion().catch((e) => toast(errMsg(e), 'error')) },
    { label: 'Explain changes with AI', icon: Sparkles, run: () => { setPanelOpen(true); setRtab('ai'); } },
    { label: 'Share workspace', icon: Share2, run: () => setShareOpen(true) },
    { label: 'Switch to Code view', icon: Code2, run: () => setMode('code') },
    { label: 'Switch to Split view', icon: Columns2, run: () => setMode('split') },
    { label: 'Switch to Diagram view', icon: Workflow, run: () => setMode('diagram') },
    { label: theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme', icon: theme === 'dark' ? Sun : Moon, run: toggleTheme },
    { label: 'Go to dashboard', icon: LayoutDashboard, run: () => nav('/dashboard') },
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [canEdit, files.length, theme, saveCodeVersion]);

  if (error) return <NotFound kind={error === 403 ? '403' : '404'} />;
  if (!ws) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-indigo" /></div>;

  return (
    <div className="min-h-screen lg:h-screen flex flex-col">
      {/* Top bar */}
      <header className="h-12 shrink-0 border-b border-outline bg-surface-container px-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link to="/dashboard" aria-label="Back to Dashboard" className="w-8 h-8 rounded-lg bg-primary text-on-primary flex items-center justify-center shrink-0"><Boxes className="w-4 h-4" /></Link>
          <input value={name} onChange={(e) => setName(e.target.value)} onBlur={renameWorkspace} onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
            readOnly={!canEdit} aria-label="Workspace name"
            className="bg-transparent border border-transparent hover:border-outline focus:border-indigo focus:bg-surface rounded-lg px-2 py-1 text-title-md min-w-0 w-40 sm:w-64" />
          <ConnectionStatus status={diagram.status} />
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setCmdOpen(true)} aria-label="Open command palette" className="hidden md:inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-surface border border-outline text-muted text-code-sm font-code hover:text-on">
            <Command className="w-3.5 h-3.5" />Ctrl+K
          </button>
          <div className="hidden sm:block mr-1"><AvatarStack users={presence} size={28} /></div>
          <ThemeToggle />
          <button type="button" onClick={() => setShareOpen(true)} className="btn-primary"><Share2 className="w-3.5 h-3.5" />Share</button>
          <button type="button" onClick={() => setPanelOpen((o) => !o)} aria-label="Toggle inspector panel" aria-pressed={panelOpen} className="btn-icon hidden lg:inline-flex"><PanelRight className="w-4 h-4" /></button>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* Left sidebar */}
        <aside className="w-full lg:w-60 shrink-0 border-b lg:border-b-0 lg:border-r border-outline bg-surface-container flex flex-col lg:overflow-y-auto">
          <div className="p-3 border-b border-outline">
            <div role="tablist" aria-label="Workspace mode" className="grid grid-cols-3 p-1 rounded-lg bg-surface-high border border-outline gap-1">
              {MODES.map(([m, label, Icon]) => (
                <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => setMode(m)}
                  className={`inline-flex items-center justify-center gap-1 py-1 rounded-sm text-label-lg ${mode === m ? 'bg-surface-container shadow-sm' : 'text-muted hover:text-on'}`}>
                  <Icon className={`w-3.5 h-3.5 ${mode === m ? 'text-indigo' : ''}`} />{label}
                </button>
              ))}
            </div>
          </div>
          <FileTree files={files} activeId={activeId} canEdit={canEdit} onSelect={selectFile} onCreate={createFile} onRename={renameFile} onDelete={deleteFile} />
        </aside>

        {/* Center */}
        <main ref={centerRef} style={{ '--r': `${ratio}%` }} className="flex-1 flex flex-col xl:flex-row min-w-0 min-h-0">
          {mode !== 'diagram' && (
            <section aria-label="Code editor" className={`flex flex-col min-w-0 min-h-[420px] xl:min-h-0 bg-surface ${mode === 'split' ? 'xl:[flex-basis:var(--r)] xl:shrink-0 xl:grow-0' : 'flex-1'}`}>
              <div className="h-10 px-2 border-b border-outline bg-surface-container flex items-center justify-between gap-2">
                <div className="flex items-center gap-1 overflow-x-auto">
                  {openIds.map((fid) => {
                    const f = files.find((x) => x._id === fid);
                    if (!f) return null;
                    return (
                      <div key={fid} className={`inline-flex items-center gap-1.5 pl-2.5 pr-1 py-1 rounded-sm font-code text-code-sm border ${fid === activeId ? 'bg-surface border-outline' : 'border-transparent text-muted hover:text-on'}`}>
                        <button type="button" onClick={() => setActiveId(fid)}>{f.name}</button>
                        <button type="button" onClick={() => closeTab(fid)} aria-label={`Close ${f.name}`} className="p-0.5 rounded-sm hover:bg-surface-high"><X className="w-3 h-3" /></button>
                      </div>
                    );
                  })}
                </div>
                {activeFile && (
                  <select aria-label="Editor language" value={activeFile.language} disabled={!canEdit} onChange={(e) => changeLanguage(e.target.value)}
                    className="rounded-sm bg-surface border border-outline px-2 py-0.5 font-code text-code-sm focus:border-indigo">
                    {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
                  </select>
                )}
              </div>
              <div className="flex-1 min-h-0">
                {activeFile
                  ? <CodeEditor key={activeFile._id} workspaceId={id} file={activeFile} theme={theme} readOnly={!canEdit} apiRef={editorApi} />
                  : <div className="h-full flex items-center justify-center text-muted text-body-sm">{files.length ? 'Select a file to start editing.' : 'Create a file to start coding.'}</div>}
              </div>
            </section>
          )}

          {mode === 'split' && (
            <div onMouseDown={startDrag} role="separator" aria-orientation="vertical" aria-label="Resize panes"
              className="hidden xl:block w-1 shrink-0 cursor-col-resize bg-outline hover:bg-indigo transition-colors duration-150" />
          )}

          {mode !== 'code' && (
            <section aria-label="Architecture diagram canvas" className="flex-1 flex flex-col min-w-0 min-h-[420px] xl:min-h-0 bg-surface-container border-t xl:border-t-0 border-outline">
              <DiagramCanvas ydoc={diagram.ydoc} theme={theme} canEdit={canEdit} apiRef={diagramApi} />
            </section>
          )}
        </main>

        {/* Right panel */}
        {panelOpen && (
          <aside className="w-full lg:w-80 shrink-0 border-t lg:border-t-0 lg:border-l border-outline bg-surface-container flex flex-col min-h-0">
            <div role="tablist" aria-label="Inspector sections" className="grid grid-cols-3 border-b border-outline shrink-0">
              {RTABS.map(([t, label]) => (
                <button key={t} type="button" role="tab" aria-selected={rtab === t} onClick={() => setRtab(t)}
                  className={`py-2.5 border-b-2 text-label-sm ${rtab === t ? 'border-indigo' : 'border-transparent text-muted hover:text-on'}`}>{label}</button>
              ))}
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto">
              {rtab === 'ai' && <AIPanel workspaceId={id} file={activeFile} editorApi={editorApi} />}
              {rtab === 'collab' && <CollaboratorList members={ws.members} presence={presence} />}
              {rtab === 'history' && (
                <VersionHistory workspaceId={id} file={activeFile} editorApi={editorApi} diagramApi={diagramApi}
                  canEdit={canEdit} refreshKey={historyTick} onSaveCode={saveCodeVersion} />
              )}
            </div>
          </aside>
        )}
      </div>

      <ShareModal open={shareOpen} onClose={() => setShareOpen(false)} inviteToken={ws.inviteToken} canManage={ws.myRole === 'owner'} onRegenerate={regenerate} />
      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} commands={commands} />
    </div>
  );
}
