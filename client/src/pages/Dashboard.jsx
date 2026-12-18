import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, LogOut, ChevronDown, Plus, Link2, FolderOpen, AlertCircle } from 'lucide-react';
import Logo from '../components/common/Logo';
import ThemeToggle from '../components/common/ThemeToggle';
import Modal from '../components/common/Modal';
import { Avatar } from '../components/common/Avatar';
import WorkspaceCard from '../components/dashboard/WorkspaceCard';
import NameModal from '../components/dashboard/NameModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { listWorkspaces, createWorkspace, renameWorkspace, deleteWorkspace } from '../services/workspaceService';
import { errMsg } from '../services/api';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const [list, setList] = useState(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [userMenu, setUserMenu] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);
  const [joinValue, setJoinValue] = useState('');
  const [renaming, setRenaming] = useState(null);

  const load = () => listWorkspaces().then(setList).catch((e) => setError(errMsg(e)));
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => (list || []).filter((w) => w.name.toLowerCase().includes(query.toLowerCase())), [list, query]);

  const create = async (name) => {
    const ws = await createWorkspace(name);
    nav(`/workspace/${ws._id}`);
  };
  const rename = async (name) => {
    await renameWorkspace(renaming._id, name);
    setRenaming(null);
    toast('Workspace renamed');
    load();
  };
  const remove = async (ws) => {
    if (!window.confirm(`Delete "${ws.name}" and all of its files?`)) return;
    try { await deleteWorkspace(ws._id); toast('Workspace deleted'); load(); } catch (e) { toast(errMsg(e), 'error'); }
  };
  const copyInvite = async (ws) => {
    await navigator.clipboard.writeText(`${window.location.origin}/join/${ws.inviteToken}`);
    toast('Invite link copied');
  };
  const join = (e) => {
    e.preventDefault();
    const token = joinValue.trim().split('/').filter(Boolean).pop();
    if (token) nav(`/join/${token}`);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 border-b border-outline bg-surface-container">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <Logo to="/dashboard" />
          <div className="flex-1 max-w-md relative flex items-center">
            <Search className="absolute left-3 w-4 h-4 text-muted pointer-events-none" aria-hidden="true" />
            <input type="search" aria-label="Search workspaces" placeholder="Search workspaces..." value={query} onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-lg bg-surface border border-outline pl-9 pr-3 py-1.5 text-body-sm focus:border-indigo" />
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <div className="relative">
              <button type="button" aria-label="Open user menu" aria-expanded={userMenu} onClick={() => setUserMenu((o) => !o)}
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-lg border border-outline bg-surface hover:bg-surface-high">
                <Avatar name={user.name} id={user._id} />
                <span className="text-label-lg hidden sm:inline">{user.name.split(' ')[0]}</span>
                <ChevronDown className="w-3.5 h-3.5 text-muted" />
              </button>
              {userMenu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setUserMenu(false)} />
                  <div className="absolute right-0 mt-2 w-56 z-20 rounded-lg bg-surface-container border border-outline shadow-lg overflow-hidden">
                    <div className="px-3 py-2 border-b border-outline">
                      <p className="text-label-lg">{user.name}</p>
                      <p className="text-body-sm text-muted truncate">{user.email}</p>
                    </div>
                    <button onClick={() => { logout(); nav('/login'); }} className="w-full flex items-center gap-2 px-3 py-2 text-body-sm hover:bg-surface-high">
                      <LogOut className="w-4 h-4" />Sign out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-headline-lg">Workspaces</h1>
            <p className="text-muted">Jump back into a live code and architecture session.</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setJoinOpen(true)} className="btn-ghost"><Link2 className="w-4 h-4" />Join with Link</button>
            <button onClick={() => setCreateOpen(true)} className="btn-primary"><Plus className="w-4 h-4" />Create Workspace</button>
          </div>
        </div>

        {error ? (
          <div role="alert" className="card p-6 flex items-center gap-3 text-error"><AlertCircle className="w-5 h-5" />{error}
            <button onClick={() => { setError(''); load(); }} className="btn-ghost ml-auto">Retry</button></div>
        ) : !list ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => <div key={i} className="card h-36 animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="card p-12 flex flex-col items-center text-center gap-3">
            <span className="w-12 h-12 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center"><FolderOpen className="w-6 h-6" /></span>
            <h2 className="text-title-md">{query ? 'No matching workspaces' : 'No workspaces yet'}</h2>
            <p className="text-muted max-w-sm">{query ? 'Try a different search.' : 'Create a new collaborative sandbox or paste an invite link from a teammate to get started.'}</p>
            {!query && <button onClick={() => setCreateOpen(true)} className="btn-primary"><Plus className="w-4 h-4" />Create Workspace</button>}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((ws) => <WorkspaceCard key={ws._id} ws={ws} userId={user._id} onRename={setRenaming} onDelete={remove} onCopy={copyInvite} />)}
          </div>
        )}
      </main>

      <NameModal open={createOpen} title="Create workspace" submitLabel="Create" onSubmit={create} onClose={() => setCreateOpen(false)} />
      <NameModal open={!!renaming} title="Rename workspace" initial={renaming?.name} submitLabel="Save" onSubmit={rename} onClose={() => setRenaming(null)} />
      <Modal open={joinOpen} onClose={() => setJoinOpen(false)} title="Join with link">
        <form onSubmit={join} className="flex flex-col gap-4">
          <input autoFocus className="input" value={joinValue} onChange={(e) => setJoinValue(e.target.value)} placeholder="Paste invite link or code" aria-label="Invite link" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setJoinOpen(false)} className="btn-ghost">Cancel</button>
            <button type="submit" disabled={!joinValue.trim()} className="btn-primary">Continue</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
