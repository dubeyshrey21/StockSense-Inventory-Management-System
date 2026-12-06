import { createContext, useContext, useEffect, useState } from 'react';
import { api, setUnauthorizedHandler } from './api';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // { name, role: 'ADMIN' | 'CUSTOMER' }
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null));
    api.get('/api/auth/me').then(setUser).catch(() => setUser(null)).finally(() => setLoading(false));
  }, []);

  const loginAdmin = async (username, password) => setUser(await api.post('/api/auth/admin/login', { username, password }));
  const loginCustomer = async (email, password) => setUser(await api.post('/api/auth/customer/login', { email, password }));
  const registerCustomer = async (form) => {
    await api.post('/api/auth/customer/register', form);
    await loginCustomer(form.email, form.password);
  };
  const logout = async () => { try { await api.post('/api/auth/logout'); } catch { /* ignore */ } setUser(null); };

  return <Ctx.Provider value={{ user, loading, loginAdmin, loginCustomer, registerCustomer, logout }}>{children}</Ctx.Provider>;
}
