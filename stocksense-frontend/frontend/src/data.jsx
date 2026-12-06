import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from './api';

const Ctx = createContext(null);
export const useData = () => useContext(Ctx);

const empty = { products: [], forecast: [], sales: [], suppliers: [], summary: null };

/** Loads everything the admin screens need in one go; call refresh() after any change. */
export function DataProvider({ children }) {
  const [state, setState] = useState({ ...empty, loading: true, error: null });

  const refresh = useCallback(async () => {
    try {
      const [products, forecast, sales, suppliers, summary] = await Promise.all([
        api.get('/api/products'), api.get('/api/analytics/forecast'), api.get('/api/sales'),
        api.get('/api/suppliers'), api.get('/api/analytics/summary'),
      ]);
      setState({ products, forecast, sales, suppliers, summary, loading: false, error: null });
    } catch (e) {
      setState((s) => ({ ...s, loading: false, error: e.message }));
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  return <Ctx.Provider value={{ ...state, refresh }}>{children}</Ctx.Provider>;
}
