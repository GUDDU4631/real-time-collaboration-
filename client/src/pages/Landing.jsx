import { Link } from 'react-router-dom';
import { Code2, Workflow, Sparkles, Globe, Zap, Layers, Database } from 'lucide-react';
import Logo from '../components/common/Logo';
import ThemeToggle from '../components/common/ThemeToggle';
import { useAuth } from '../context/AuthContext';

const CODE = [
  "export async function handleStripeEvent(req, res) {",
  "  const sig = req.headers['stripe-signature'];",
  "  const event = verifySignature(req.rawBody, sig);",
  "  await eventQueue.publish('billing.settled', event);",
  "  await cache.del(`invoice:${event.data.id}`);",
  "  return res.status(200).json({ received: true });",
  "}",
];
const NODES = [
  [Globe, 'API Gateway', 'POST /hook', 'bg-warning-container text-on-warning-container'],
  [Layers, 'Event Queue', 'RabbitMQ', 'bg-warning-container text-on-warning-container'],
  [Zap, 'Redis Cache', 'TTL 300s', 'bg-success-container text-on-success-container'],
  [Database, 'Billing DB', 'PostgreSQL', 'bg-primary-container text-on-primary-container'],
];
const FEATURES = [
  [Code2, 'Live Code', 'Monaco + remote cursors', 'Multi-file tabs, syntax highlighting and conflict-free merging powered by Yjs CRDTs.'],
  [Workflow, 'Live Diagrams', 'React Flow canvas', 'Drag Frontend, Backend, Database, API, Cache and Queue nodes and connect them together.'],
  [Sparkles, 'AI Explanations', 'Diff-aware review', 'Get plain-language summaries of what changed, why it matters and what might break.'],
];

export default function Landing() {
  const { token } = useAuth();
  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 border-b border-outline bg-surface-container">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <Logo />
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6 text-label-lg text-muted">
            <a href="#features" className="hover:text-on">Features</a>
            <a href="#preview" className="hover:text-on">Live Workspace</a>
            <Link to="/dashboard" className="hover:text-on">Dashboard</Link>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {!token && <Link to="/login" className="btn-ghost hidden sm:inline-flex">Sign in</Link>}
            <Link to={token ? '/dashboard' : '/register'} className="btn-primary">{token ? 'Open Dashboard' : 'Start Collaborating'}</Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-6">
          <div className="max-w-3xl mx-auto text-center flex flex-col items-center gap-4">
            <span className="chip bg-primary-container text-on-primary-container px-3 py-1"><span className="w-1.5 h-1.5 rounded-full bg-success" />Real-time CRDT code + React Flow architecture</span>
            <h1 className="text-display-sm md:text-display-lg text-balance">Code and architect systems together, in real time.</h1>
            <p className="text-muted max-w-2xl">CollabSandbox pairs a multiplayer Monaco code editor with a live system-architecture canvas and AI diff explanations—so engineering teams design, ship, and review in one shared workspace.</p>
            <div className="flex flex-wrap justify-center gap-2 mt-2">
              <Link to={token ? '/dashboard' : '/register'} className="btn-primary px-5 py-2.5">Start Collaborating</Link>
              <Link to="/dashboard" className="btn-ghost px-5 py-2.5">Open Dashboard</Link>
            </div>
          </div>
        </section>

        <section id="preview" className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          <div className="card overflow-hidden shadow-xl">
            <div className="h-10 px-3 border-b border-outline flex items-center justify-between text-body-sm">
              <span className="font-code">payment-gateway-v2</span>
              <span className="flex items-center gap-3 text-muted"><span className="chip bg-success-container text-on-success-container"><span className="w-1.5 h-1.5 rounded-full bg-success" />Connected</span>3 active</span>
            </div>
            <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-outline">
              <div className="p-4 font-code text-code-sm bg-surface">
                {CODE.map((l, i) => (
                  <div key={i} className="flex gap-4 items-center">
                    <span className="w-5 text-right text-muted tabular-nums">{i + 1}</span><span>{l}</span>
                    {i === 3 && <span className="ml-2 px-1.5 rounded-sm bg-indigo text-white text-label-sm font-sans">Alice</span>}
                    {i === 5 && <span className="ml-2 px-1.5 rounded-sm bg-success text-black text-label-sm font-sans">Bob</span>}
                  </div>
                ))}
              </div>
              <div className="p-4 bg-surface">
                <p className="text-label-lg mb-3">Architecture Topology <span className="text-muted font-normal">4 nodes · 3 edges</span></p>
                <div className="grid grid-cols-2 gap-3">
                  {NODES.map(([Icon, title, sub, cls]) => (
                    <div key={title} className="rounded-lg bg-surface-container border border-outline p-3 flex items-center gap-2">
                      <span className={`w-8 h-8 rounded-sm flex items-center justify-center ${cls}`}><Icon className="w-4 h-4" /></span>
                      <div><p className="text-label-sm">{title}</p><p className="font-code text-code-sm text-muted">{sub}</p></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 flex flex-col gap-8">
          <div className="text-center">
            <h2 className="text-headline-lg">Built for synchronized engineering</h2>
            <p className="text-muted mt-2">Every keystroke, node connection, and AI review stays in sync across your team.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {FEATURES.map(([Icon, title, sub, body]) => (
              <div key={title} className="card p-5 flex flex-col gap-3">
                <span className="w-10 h-10 rounded-lg bg-primary-container text-on-primary-container flex items-center justify-center"><Icon className="w-5 h-5" /></span>
                <div><h3 className="text-title-md">{title}</h3><p className="text-body-sm text-indigo">{sub}</p></div>
                <p className="text-body-sm text-muted">{body}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-outline bg-surface-container">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex items-center justify-between text-body-sm text-muted">
          <Logo /><span>© {new Date().getFullYear()} CollabSandbox</span>
        </div>
      </footer>
    </div>
  );
}
