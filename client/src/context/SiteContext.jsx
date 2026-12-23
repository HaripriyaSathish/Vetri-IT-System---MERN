import { createContext, useContext, useEffect, useState } from 'react';
import api from '../lib/api';
import { SsrDataContext } from '../lib/ssrData';

const SiteContext = createContext({ settings: {}, services: [], solutions: [] });

export function SiteProvider({ children }) {
  const ssr = useContext(SsrDataContext); // menu/footer data already in the server's HTML
  const [site, setSite] = useState(ssr?.site || { settings: {}, services: [], solutions: [] });
  useEffect(() => {
    if (ssr?.site) return;
    api.get('/site').then((r) => setSite(r.data)).catch(() => {});
  }, [ssr]);
  return <SiteContext.Provider value={site}>{children}</SiteContext.Provider>;
}

export const useSite = () => useContext(SiteContext);
