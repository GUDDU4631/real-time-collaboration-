import { useCallback, useEffect, useState } from 'react';
import { applyNodeChanges, applyEdgeChanges } from '@xyflow/react';

const uid = (p) => `${p}-${crypto.randomUUID().slice(0, 8)}`;

/**
 * Syncs React Flow nodes/edges with Yjs.
 * Each node/edge is its own entry in a Y.Map, so simultaneous edits
 * to different items never overwrite each other.
 */
export default function useDiagramSync(ydoc) {
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);

  useEffect(() => {
    if (!ydoc) { setNodes([]); setEdges([]); return; }
    const yn = ydoc.getMap('nodes');
    const ye = ydoc.getMap('edges');
    // keep local-only fields (selected, measured) while taking Yjs data
    const merge = (map) => (prev) =>
      Array.from(map.values()).map((x) => {
        const old = prev.find((p) => p.id === x.id);
        return old ? { ...old, ...x } : x;
      });
    const sync = () => { setNodes(merge(yn)); setEdges(merge(ye)); };
    yn.observe(sync);
    ye.observe(sync);
    sync();
    return () => { yn.unobserve(sync); ye.unobserve(sync); };
  }, [ydoc]);

  const onNodesChange = useCallback((changes) => {
    setNodes((ns) => applyNodeChanges(changes, ns));
    if (!ydoc) return;
    const yn = ydoc.getMap('nodes');
    const ye = ydoc.getMap('edges');
    ydoc.transact(() => {
      changes.forEach((c) => {
        if (c.type === 'position' && c.position && yn.has(c.id)) yn.set(c.id, { ...yn.get(c.id), position: c.position });
        if (c.type === 'remove') {
          yn.delete(c.id);
          [...ye.entries()].forEach(([k, e]) => (e.source === c.id || e.target === c.id) && ye.delete(k));
        }
      });
    });
  }, [ydoc]);

  const onEdgesChange = useCallback((changes) => {
    setEdges((es) => applyEdgeChanges(changes, es));
    if (!ydoc) return;
    ydoc.transact(() => changes.forEach((c) => c.type === 'remove' && ydoc.getMap('edges').delete(c.id)));
  }, [ydoc]);

  const onConnect = useCallback((p) => {
    if (!ydoc) return;
    const id = uid('e');
    ydoc.getMap('edges').set(id, { id, source: p.source, target: p.target, sourceHandle: p.sourceHandle ?? null, targetHandle: p.targetHandle ?? null, animated: true });
  }, [ydoc]);

  const addNode = useCallback((kind, position) => {
    if (!ydoc) return;
    const id = uid('n');
    ydoc.getMap('nodes').set(id, { id, type: 'custom', position, data: { kind, label: kind } });
  }, [ydoc]);

  const renameNode = useCallback((id, label) => {
    const yn = ydoc?.getMap('nodes');
    const cur = yn?.get(id);
    if (cur) yn.set(id, { ...cur, data: { ...cur.data, label } });
  }, [ydoc]);

  const getSnapshot = useCallback(() => ({
    nodes: Array.from(ydoc.getMap('nodes').values()),
    edges: Array.from(ydoc.getMap('edges').values()),
  }), [ydoc]);

  const restore = useCallback((snap) => {
    const yn = ydoc.getMap('nodes');
    const ye = ydoc.getMap('edges');
    ydoc.transact(() => {
      yn.clear(); ye.clear();
      (snap.nodes || []).forEach((n) => yn.set(n.id, n));
      (snap.edges || []).forEach((e) => ye.set(e.id, e));
    });
  }, [ydoc]);

  return { nodes, edges, onNodesChange, onEdgesChange, onConnect, addNode, renameNode, getSnapshot, restore };
}
