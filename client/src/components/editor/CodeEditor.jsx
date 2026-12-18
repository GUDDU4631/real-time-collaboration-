import { useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import { MonacoBinding } from 'y-monaco';
import useYDoc from '../../hooks/useYDoc';

/**
 * Monaco bound to a Yjs text. apiRef exposes getText/setText so the
 * AI panel and version history can read or replace the content.
 */
export default function CodeEditor({ workspaceId, file, theme, readOnly, apiRef }) {
  const { ydoc, provider } = useYDoc(workspaceId, `code:${file._id}`);
  const [editor, setEditor] = useState(null);

  useEffect(() => {
    if (!editor || !ydoc || !provider) return;
    const ytext = ydoc.getText('monaco');
    const binding = new MonacoBinding(ytext, editor.getModel(), new Set([editor]), provider.awareness);
    apiRef.current = {
      getText: () => ytext.toString(),
      setText: (t) => ydoc.transact(() => { ytext.delete(0, ytext.length); ytext.insert(0, t); }),
    };
    return () => { binding.destroy(); apiRef.current = null; };
  }, [editor, ydoc, provider, apiRef]);

  // colored remote cursor + name label per collaborator
  useEffect(() => {
    if (!provider) return;
    const el = document.createElement('style');
    document.head.appendChild(el);
    const aw = provider.awareness;
    const update = () => {
      let css = '';
      aw.getStates().forEach((s, id) => {
        if (id === aw.clientID || !s.user) return;
        const name = String(s.user.name).replace(/["'\\<>\n\r]/g, '');
        const c = s.user.color;
        css += `.yRemoteSelection-${id}{background:${c}40}.yRemoteSelectionHead-${id}{border-color:${c}}.yRemoteSelectionHead-${id}::after{content:"${name}";background:${c}}`;
      });
      el.textContent = css;
    };
    aw.on('change', update);
    update();
    return () => { aw.off('change', update); el.remove(); };
  }, [provider]);

  return (
    <Editor
      height="100%"
      theme={theme === 'dark' ? 'vs-dark' : 'light'}
      language={file.language}
      onMount={setEditor}
      loading={<span className="text-muted text-body-sm">Loading editor…</span>}
      options={{
        fontFamily: '"JetBrains Mono", monospace', fontSize: 13, readOnly,
        minimap: { enabled: false }, automaticLayout: true, scrollBeyondLastLine: false,
        padding: { top: 12 }, renderLineHighlight: 'line',
      }}
    />
  );
}
