// Server entry: renders the same app as main.jsx to HTML. Built with "vite build --ssr" to dist-ssr
// and used by server/src/middleware/ssr.js.
import React from 'react';
import { PassThrough } from 'node:stream';
import { renderToPipeableStream } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { HelmetProvider } from 'react-helmet-async';
import App from './App';
import { SsrDataContext } from './lib/ssrData';
import { EXPERTISE_PAGES, PRODUCTS_PAGE, PROJECTS_PAGE, ABOUT_PAGE, CONTACT_PAGE } from './lib/sectionTypes';

// public path -> page slug, and old addresses -> new ones (same pages as the routes in App.jsx)
const PAGES = new Map([['/', 'home']]);
const MOVED = new Map([['/index.html', '/']]);
[ABOUT_PAGE, CONTACT_PAGE, PRODUCTS_PAGE, PROJECTS_PAGE, ...EXPERTISE_PAGES].forEach(({ slug, path, oldPath }) => {
  const url = `/${path || slug}`;
  PAGES.set(url, slug);
  MOVED.set(`${url}.html`, url); // addresses of the previous website, e.g. /about.html
  if (oldPath) { MOVED.set(`/${oldPath}`, url); MOVED.set(`/${oldPath}.html`, url); }
});

// { slug } for a public page, { redirect } for a moved one, null for an unknown address
export function matchRoute(pathname) {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (PAGES.has(clean)) return { slug: PAGES.get(clean) };
  const lower = clean.toLowerCase();
  if (MOVED.has(lower)) return { redirect: MOVED.get(lower) };
  return PAGES.has(lower) ? { redirect: lower } : null;
}

export function render(url, data) {
  return new Promise((resolve, reject) => {
    const helmetContext = {};
    const { pipe, abort } = renderToPipeableStream(
      <React.StrictMode>
        <HelmetProvider context={helmetContext}>
          <SsrDataContext.Provider value={data}>
            <StaticRouter location={url}>
              <App />
            </StaticRouter>
          </SsrDataContext.Provider>
        </HelmetProvider>
      </React.StrictMode>,
      {
        progressiveChunkSize: Infinity, // keep every section in place in the HTML (no out-of-order chunks)
        // everything, including the code-split page, is ready: send it as one piece
        onAllReady() {
          const chunks = [];
          const out = new PassThrough();
          out.on('data', (c) => chunks.push(c));
          out.on('error', reject);
          out.on('end', () => {
            clearTimeout(timer);
            const { helmet: h } = helmetContext;
            // no page meta (e.g. "not found"): keep the default title from index.html
            const title = h?.title.toString() || '';
            const head = h ? [/<title[^>]*><\/title>/.test(title) ? '' : title, h.meta.toString(), h.link.toString(), h.script.toString()] : [];
            resolve({ html: Buffer.concat(chunks).toString('utf8'), head: head.filter(Boolean).join('\n    ') });
          });
          pipe(out);
        },
        onError: reject,
        onShellError: reject,
      },
    );
    const timer = setTimeout(() => { abort(); reject(new Error('SSR timed out')); }, 10000);
  });
}
