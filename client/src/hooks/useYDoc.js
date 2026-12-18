import { useEffect, useState } from 'react';
import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';
import { useAuth } from '../context/AuthContext';
import { colorFor } from '../utils/colors';

const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:1234';

/**
 * Connects one Yjs document to the collab-server.
 * Room = `${workspaceId}/${docName}` (e.g. "<id>/code:<fileId>" or "<id>/diagram").
 * status: 'connected' | 'connecting' | 'disconnected'
 */
export default function useYDoc(workspaceId, docName) {
  const { token, user } = useAuth();
  const [conn, setConn] = useState({ ydoc: null, provider: null });
  const [status, setStatus] = useState('connecting');

  useEffect(() => {
    if (!workspaceId || !docName || !token) return;
    const ydoc = new Y.Doc();
    const provider = new WebsocketProvider(WS_URL, `${workspaceId}/${docName}`, ydoc, { params: { token } });
    provider.awareness.setLocalStateField('user', { id: user._id, name: user.name, color: colorFor(user._id) });

    const onStatus = (e) => setStatus(e.status);
    provider.on('status', onStatus);
    setConn({ ydoc, provider });

    return () => {
      provider.off('status', onStatus);
      provider.destroy();
      ydoc.destroy();
      setConn({ ydoc: null, provider: null });
      setStatus('connecting');
    };
  }, [workspaceId, docName, token, user._id, user.name]);

  return { ...conn, status };
}
