import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import Logo from '../components/common/Logo';
import ThemeToggle from '../components/common/ThemeToggle';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../services/api';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Auth({ mode }) {
  const isRegister = mode === 'register';
  const { login, register, token } = useAuth();
  const nav = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  if (token) return <Navigate to={from} replace />;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const e = {};
    if (isRegister && !form.name.trim()) e.name = 'Name is required.';
    if (!EMAIL_RE.test(form.email)) e.email = 'Enter a valid email address.';
    if (form.password.length < 6) e.password = 'Password must be at least 6 characters.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    setServerError('');
    if (!validate()) return;
    setLoading(true);
    try {
      if (isRegister) await register(form.name.trim(), form.email, form.password);
      else await login(form.email, form.password);
      nav(from, { replace: true });
    } catch (e) {
      setServerError(errMsg(e));
    } finally {
      setLoading(false);
    }
  };

  const Field = ({ k, label, type = 'text', placeholder, autoComplete }) => (
    <label className="flex flex-col gap-1.5">
      <span className="text-label-lg">{label}</span>
      <input type={type} value={form[k]} onChange={set(k)} placeholder={placeholder} autoComplete={autoComplete}
        aria-invalid={!!errors[k]} className={`input ${errors[k] ? 'border-error' : ''}`} />
      {errors[k] && <span role="alert" className="text-body-sm text-error">{errors[k]}</span>}
    </label>
  );

  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      <section className="flex flex-col justify-between p-6 sm:p-12">
        <div className="flex items-center justify-between"><Logo /><ThemeToggle /></div>

        <div className="w-full max-w-md mx-auto my-8 flex flex-col gap-6">
          <div>
            <h1 className="text-headline-lg">{isRegister ? 'Create your account' : 'Welcome back'}</h1>
            <p className="text-muted mt-1">
              {isRegister ? 'Start a collaborative sandbox with your team.' : 'Sign in to resume your collaborative sandboxes.'}
            </p>
          </div>

          <div role="tablist" aria-label="Authentication mode" className="grid grid-cols-2 p-1 rounded-lg bg-surface-high border border-outline gap-1">
            {[['login', 'Sign in'], ['register', 'Create account']].map(([m, label]) => (
              <Link key={m} to={`/${m}`} state={location.state} role="tab" aria-selected={mode === m}
                className={`py-1.5 rounded-sm text-center text-label-lg ${mode === m ? 'bg-surface-container shadow-sm' : 'text-muted hover:text-on'}`}>
                {label}
              </Link>
            ))}
          </div>

          <form onSubmit={submit} noValidate className="flex flex-col gap-4">
            {isRegister && Field({ k: 'name', label: 'Full name', placeholder: 'Alice Chen', autoComplete: 'name' })}
            {Field({ k: 'email', label: 'Work email', type: 'email', placeholder: 'you@company.com', autoComplete: 'email' })}
            {Field({ k: 'password', label: 'Password', type: 'password', placeholder: '••••••••', autoComplete: isRegister ? 'new-password' : 'current-password' })}
            {serverError && <p role="alert" className="text-body-sm text-error px-3 py-2 rounded-lg bg-error-container/20 border border-error/40">{serverError}</p>}
            <button type="submit" disabled={loading} className="btn-primary py-2.5">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {isRegister ? 'Create account' : 'Sign in to Workspace'}
            </button>
          </form>
        </div>
        <p className="text-body-sm text-muted text-center">Secured with JWT · Passwords are hashed with bcrypt.</p>
      </section>

      <section className="hidden lg:flex flex-col justify-center gap-6 p-12 bg-surface-container border-l border-outline">
        <div className="panel-card font-code text-code-sm p-4 max-w-lg w-full mx-auto">
          <div className="flex items-center justify-between mb-3 text-muted"><span>auth-service-mesh</span><span className="chip bg-success-container text-on-success-container"><span className="w-1.5 h-1.5 rounded-full bg-success" />Live Session</span></div>
          <p>verifyToken(jwt, {'{'} audience: 'sandbox' {'}'})</p>
          <p className="mt-1 px-1.5 rounded-sm bg-primary-container/60 text-on-primary-container">// AI: Added audience check to prevent token replay</p>
        </div>
        <div className="max-w-lg mx-auto">
          <h2 className="text-headline-md">One workspace for code, diagrams, and AI diff reviews.</h2>
          <p className="text-muted mt-2">Share an invite link and watch remote cursors, architecture nodes, and version snapshots sync instantaneously.</p>
        </div>
      </section>
    </main>
  );
}
