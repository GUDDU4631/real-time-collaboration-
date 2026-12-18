import { Link } from 'react-router-dom';
import { FileQuestion, ShieldAlert } from 'lucide-react';
import Logo from '../components/common/Logo';
import ThemeToggle from '../components/common/ThemeToggle';

export default function NotFound({ kind = '404' }) {
  const forbidden = kind === '403';
  const Icon = forbidden ? ShieldAlert : FileQuestion;
  return (
    <div className="min-h-screen flex flex-col">
      <header className="h-14 border-b border-outline bg-surface-container px-4 sm:px-6 flex items-center justify-between">
        <Logo />
        <ThemeToggle />
      </header>
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="card p-8 max-w-md w-full text-center flex flex-col items-center gap-4">
          <span className={`w-12 h-12 rounded-full flex items-center justify-center ${forbidden ? 'bg-warning-container text-on-warning-container' : 'bg-primary-container text-on-primary-container'}`}>
            <Icon className="w-6 h-6" aria-hidden="true" />
          </span>
          <p className="chip bg-surface-high text-muted font-code">{forbidden ? '403 · Unauthorized' : '404 · Not Found'}</p>
          <h1 className="text-headline-md">{forbidden ? 'Access restricted' : 'Workspace not found'}</h1>
          <p className="text-muted text-body-sm">
            {forbidden
              ? 'You do not have permission to view this workspace. Request an invite link from the workspace owner.'
              : 'This sandbox link may have expired or the workspace was deleted by its owner.'}
          </p>
          <Link to="/dashboard" className="btn-primary w-full">Return to Dashboard</Link>
          {forbidden && <Link to="/login" className="btn-ghost w-full">Sign in with another account</Link>}
        </div>
      </main>
    </div>
  );
}
