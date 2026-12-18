import { useEffect, useState } from 'react';

/** Unique online users (from Yjs awareness), including yourself. */
export default function usePresence(provider) {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    if (!provider) return setUsers([]);
    const awareness = provider.awareness;
    const update = () => {
      const map = new Map();
      awareness.getStates().forEach((s) => s.user && map.set(s.user.id, s.user));
      setUsers([...map.values()]);
    };
    awareness.on('change', update);
    update();
    return () => awareness.off('change', update);
  }, [provider]);

  return users;
}
