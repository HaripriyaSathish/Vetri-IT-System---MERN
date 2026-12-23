// Data the server already used to render this page (server/src/middleware/ssr.js).
// The first render must use the same data as the server's HTML, or hydration would not match.
import { createContext, useContext, useEffect, useState } from 'react';
import api from './api';

export const SsrDataContext = createContext(null); // { site, pages: { [slug]: page data } }

// The JSON the server put in the page (null in dev, in the admin and when the page was not server-rendered)
export const readSsrData = () => {
  const el = document.getElementById('__SSR_DATA__');
  return el ? JSON.parse(el.textContent) : null;
};

// One page's content: from the server's HTML on the first load, from the API after that
export function usePageData(slug) {
  const ssr = useContext(SsrDataContext);
  const [data, setData] = useState(ssr?.pages?.[slug] || null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (ssr?.pages?.[slug]) {
      delete ssr.pages[slug]; // used once: coming back to this page loads it fresh
      return undefined;
    }
    let on = true;
    api.get(`/pages/${slug}`).then((r) => on && setData(r.data)).catch(() => on && setError(true));
    return () => { on = false; };
  }, [slug, ssr]);

  return { data, error };
}
