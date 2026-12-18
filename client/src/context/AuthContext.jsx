import { createContext, useContext, useEffect, useState } from 'react';
import { getStoredAuth } from '../services/api';
import { loginRequest, registerRequest, meRequest } from '../services/authService';

const Ctx = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getStoredAuth()?.token || null);
  const [user, setUser] = useState(() => getStoredAuth()?.user || null);
  const [loading, setLoading] = useState(!!getStoredAuth()?.token);

  const logout = () => {
    localStorage.removeItem('auth');
    setToken(null);
    setUser(null);
  };

  const save = ({ token: t, ...u }) => {
    localStorage.setItem('auth', JSON.stringify({ token: t, user: u }));
    setToken(t);
    setUser(u);
  };

  // validate stored token on first load
  useEffect(() => {
    if (!token) return setLoading(false);
    meRequest().then(setUser).catch(logout).finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (email, password) => save(await loginRequest(email, password));
  const register = async (name, email, password) => save(await registerRequest(name, email, password));

  return <Ctx.Provider value={{ user, token, loading, login, register, logout }}>{children}</Ctx.Provider>;
}
export const useAuth = () => useContext(Ctx);
