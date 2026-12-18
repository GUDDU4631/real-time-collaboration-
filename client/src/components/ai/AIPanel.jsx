import { useState } from 'react';
import { createPatch } from 'diff';
import { Sparkles, Loader2 } from 'lucide-react';
import DiffViewer from './DiffViewer';
import { listFileVersions, getFileVersion } from '../../services/workspaceService';
import { explainDiff } from '../../services/aiService';
import { errMsg } from '../../services/api';

const List = ({ items }) => (
  <ul className="mt-0.5 list-disc pl-4 text-muted">{(items || []).map((x, i) => <li key={i}>{x}</li>)}</ul>
);

export default function AIPanel({ workspaceId, file, editorApi }) {
  const [loading, setLoading] = useState(false);
  const [diff, setDiff] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const explain = async () => {
    const content = editorApi.current?.getText();
    if (!file || content == null) return setError('Open a file first.');
    setLoading(true); setError(''); setResult(null);
    try {
      // compare current content with the latest saved version
      const versions = await listFileVersions(workspaceId, file._id);
      const base = versions[0] ? (await getFileVersion(workspaceId, versions[0]._id)).content : '';
      const patch = createPatch(file.name, base, content, '', '', { context: 2 }).split('\n').slice(4).join('\n');
      setDiff(patch);
      if (!/^[+-]/m.test(patch)) { setError('No changes since the last saved version. Press Ctrl+S to save a version, edit the code, then explain again.'); return; }
      setResult(await explainDiff(workspaceId, patch, file.language));
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  };

  const Section = ({ title, tone = '', children }) => (
    <div><h3 className={`text-label-sm ${tone}`}>{title}</h3>{children}</div>
  );

  return (
    <div className="p-3 flex flex-col gap-3 overflow-y-auto">
      <button type="button" onClick={explain} disabled={loading || !file} className="btn-primary w-full py-2">
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}Explain Changes
      </button>

      {error && <p role="alert" className="text-body-sm text-warning panel-card p-3">{error}</p>}
      {diff && /^[+-]/m.test(diff) && <DiffViewer name={file.name} diff={diff} />}

      {loading && (
        <div className="panel-card p-3 flex flex-col gap-2 animate-pulse" aria-label="Loading explanation">
          <div className="h-4 w-1/2 rounded-sm bg-surface-high" /><div className="h-3 w-full rounded-sm bg-surface-high" /><div className="h-3 w-5/6 rounded-sm bg-surface-high" />
        </div>
      )}

      {result && (
        <div className="panel-card p-3 flex flex-col gap-3 text-body-sm">
          <Section title="What changed"><p className="text-muted mt-0.5">{result.whatChanged}</p></Section>
          <Section title="Why it matters"><p className="text-muted mt-0.5">{result.whyItMatters}</p></Section>
          <Section title="Affected functions">
            <div className="mt-0.5 flex flex-wrap gap-1">{(result.affectedFunctions || []).map((f, i) => <code key={i} className="font-code text-code-sm px-1.5 rounded-sm bg-primary-container text-on-primary-container">{f}</code>)}</div>
          </Section>
          <Section title="Possible bugs" tone="text-warning"><List items={result.possibleBugs} /></Section>
          <Section title="Suggestions" tone="text-success"><List items={result.suggestions} /></Section>
        </div>
      )}

      {!loading && !result && !error && !diff && (
        <p className="text-body-sm text-muted">Save a version (Ctrl+S), keep editing, then click “Explain Changes” to get an AI review of what changed.</p>
      )}
    </div>
  );
}
