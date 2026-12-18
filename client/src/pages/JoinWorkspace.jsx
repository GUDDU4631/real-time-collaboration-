import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Loader2 } from 'lucide-react';
import Logo from '../components/common/Logo';
import ThemeToggle from '../components/common/ThemeToggle';
import { Avatar } from '../components/common/Avatar';
import { invitePreview, joinWorkspace } from '../services/workspaceService';
import { errMsg } from '../services/api';
import NotFound from './NotFound';

export default function JoinWorkspace() {
  const { token } = useParams();
  const nav = useNavigate();
  const [info, setInfo] = useState(null);
  const [invalid, setInvalid] = useState(false);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    invitePreview(token).then(setInfo).catch(() => setInvalid(true));
  }, [token]);

  const join = async () => {
    setJoining(true);
    try {
      const ws = await joinWorkspace(token);
      nav(`/workspace/${ws._id}`, { replace: true });
    } catch (e) {
      setError(errMsg(e));
      setJoining(false);
    }
  };

  if (invalid) return <NotFound kind="404" />;

  return (
    <div className="min-h-screen flex flex-col">
      <header className="h-14 border-b border-outline bg-surface-container px-4 sm:px-6 flex items-center justify-between"><Logo /><ThemeToggle /></header>
      <main className="flex-1 flex items-center justify-center p-4">
        <section className="card w-full max-w-md p-6 flex flex-col gap-5">
          {!info ? (
            <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-indigo" /></div>
          ) : (
            <>
              <div className="flex items-center gap-3">
                <Avatar name={info.invitedBy} id={info.invitedBy} size={44} />
                <div>
                  <p className="text-body-sm text-muted">Invitation from</p>
                  <p className="text-title-md">{info.invitedBy}</p>
                </div>
              </div>
              <div className="panel-card p-4 flex flex-col gap-2">
                <h1 className="text-headline-md font-code">{info.name}</h1>
                <p className="text-body-sm text-muted">You are invited as an <strong className="text-on">Editor</strong>.</p>
              </div>
              {error && <p role="alert" className="text-body-sm text-error">{error}</p>}
              <div className="flex flex-col gap-2">
                <button onClick={join} disabled={joining} className="btn-primary py-2.5">
                  {joining ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                  Join Workspace
                </button>
                <Link to="/dashboard" className="btn text-muted hover:text-on">Back to Dashboard</Link>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
