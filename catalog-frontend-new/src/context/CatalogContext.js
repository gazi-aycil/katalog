import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { loadCatalog } from '../services/catalogApi';

const CatalogContext = createContext(null);
export const useCatalog = () => useContext(CatalogContext);

// Veriler bir kez yüklenir; sayfalar arasında gezinirken yeniden istek atılmaz
export function CatalogProvider({ children }) {
  const [state, setState] = useState({ status: 'loading', categories: [], products: [], features: [] });

  const reload = useCallback(async () => {
    setState((prev) => ({ ...prev, status: 'loading' }));
    try {
      setState({ status: 'ready', ...(await loadCatalog()) });
    } catch {
      setState((prev) => ({ ...prev, status: 'error' }));
    }
  }, []);

  // Panelde kaydedilen değişikliği listeyi yeniden indirmeden yansıtır: update('products', (list) => ...)
  const update = useCallback((key, change) => {
    setState((prev) => ({ ...prev, [key]: change(prev[key]) }));
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const value = useMemo(() => ({ ...state, reload, update }), [state, reload, update]);
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}
