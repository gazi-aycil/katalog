import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { loadCatalog } from '../services/catalogApi';

const CatalogContext = createContext(null);
export const useCatalog = () => useContext(CatalogContext);

// Katalog bir kez yüklenir; sayfalar arasında gezinirken yeniden istek atılmaz
export function CatalogProvider({ children }) {
  const [state, setState] = useState({ status: 'loading', categories: [], products: [], features: [] });

  const load = useCallback(async () => {
    setState((prev) => ({ ...prev, status: 'loading' }));
    try {
      setState({ status: 'ready', ...(await loadCatalog()) });
    } catch {
      setState((prev) => ({ ...prev, status: 'error' }));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return <CatalogContext.Provider value={{ ...state, reload: load }}>{children}</CatalogContext.Provider>;
}
