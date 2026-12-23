// Server-side rendering: every public page is sent as complete HTML (text, cards, FAQs, links, SEO tags and
// schema), so visitors and crawlers that don't run JavaScript get the same content. The React app itself renders
// it (client/src/entry-server.jsx, built to client/dist-ssr) with data from the database; the browser then
// takes over the same markup with hydrateRoot (client/src/main.jsx).
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import { getPageData, getSiteData } from '../services/pageData.js';

const TTL = 60 * 1000; // safety net; an admin save clears the cache at once (clearSsrCacheOnSave)
const cache = new Map(); // public path -> { at, html }
let version = 0; // goes up on every admin save, so a page rendered from older data is never cached

export const clearSsrCacheOnSave = (req, res, next) => {
  if (req.method !== 'GET') {
    res.on('finish', () => {
      if (res.statusCode < 400) { version += 1; cache.clear(); }
    });
  }
  next();
};

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Same srcset the client builds for the hero <img> (client/src/lib/media.js imageSrcSet, width 2000),
// so the browser reuses the preloaded file instead of downloading it twice.
const HERO_SRCSET = [160, 320, 480, 640, 900, 1200, 1400, 1920];
const heroPreload = (data) => {
  const content = data.sections.find((s) => s.section_key === 'hero')?.content;
  const url = content?.background?.url;
  if (!/^\/media\/[^?]+\.(png|jpe?g|webp)$/i.test(url || '')) return '';
  const srcset = HERO_SRCSET.map((w) => `${url}?w=${w} ${w}w`).join(', ');
  return `<link rel="preload" as="image" href="${esc(url)}?w=2000" imagesrcset="${esc(srcset)}" imagesizes="100vw" fetchpriority="high" />`;
};

// JSON inside a <script>: "<" is escaped so the content can never close the tag
const json = (v) => JSON.stringify(v).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

const once = (load) => { // keeps a file's result until the file changes (a new client build)
  let mtime; let value;
  return async (file) => {
    const { mtimeMs } = fs.statSync(file);
    if (mtimeMs !== mtime) { value = await load(file, mtimeMs); mtime = mtimeMs; }
    return value;
  };
};

export function ssr(clientDir) {
  const indexFile = path.join(clientDir, 'dist/index.html');
  const manifestFile = path.join(clientDir, 'dist/.vite/manifest.json');
  const entryFile = path.join(clientDir, 'dist-ssr/entry-server.js');
  const loadTemplate = once((f) => { cache.clear(); return fs.readFileSync(f, 'utf8'); });
  const loadEntry = once((f, v) => import(`${pathToFileURL(f).href}?v=${v}`));

  // CSS and JS of the code-split service page: linked in the HTML so the page is styled from the first paint
  const loadServiceAssets = once((f) => {
    const manifest = JSON.parse(fs.readFileSync(f, 'utf8'));
    const css = new Set(); const js = new Set();
    const add = (key) => {
      const chunk = manifest[key];
      if (!chunk || chunk.isEntry || js.has(chunk.file)) return;
      js.add(chunk.file);
      (chunk.imports || []).forEach(add);
      (chunk.css || []).forEach((c) => css.add(c));
    };
    add('src/pages/ServicePage.jsx');
    return [
      ...[...css].map((c) => `<link rel="stylesheet" crossorigin href="/${c}">`),
      ...[...js].map((j) => `<link rel="modulepreload" crossorigin href="/${j}">`),
    ].join('\n    ');
  });

  const send = (res, html, status = 200) => res.status(status).set('Cache-Control', 'no-cache').type('html').send(html);

  return async (req, res, next) => {
    let template;
    try {
      template = await loadTemplate(indexFile);
      // the admin panel is a browser-only app
      if (/^\/admin(\/|$)/.test(req.path)) return send(res, template);

      const { matchRoute, render } = await loadEntry(entryFile);
      const route = matchRoute(req.path);
      if (route?.redirect) return res.redirect(301, route.redirect + req.originalUrl.slice(req.path.length));

      // "/about" and "/about/" only: endless "/about////" variants must not fill the cache
      const key = route && !req.path.endsWith('//') && req.path;
      const hit = key && cache.get(key);
      if (hit && Date.now() - hit.at < TTL) return send(res, hit.html);

      const startVersion = version;
      const [page, site] = await Promise.all([route ? getPageData(route.slug) : null, getSiteData()]);
      const found = Boolean(route && page);
      // exactly what the browser will parse, so both renders start from the same data
      const data = JSON.parse(JSON.stringify({ site, pages: found ? { [route.slug]: page } : {} }));

      let out;
      try {
        // a known page without content in the database is shown as "not found" too
        out = await render(found ? req.path : '/404', data);
      } catch (err) {
        console.error(`SSR failed for ${req.path}:`, err);
        return send(res, template, found ? 200 : 404); // the browser renders the page as before
      }

      const head = [
        out.head,
        found ? '' : '<meta name="robots" content="noindex" />',
        found && route.slug === 'home' ? heroPreload(data.pages.home) : '',
      ].filter(Boolean).join('\n    ');
      // after the main stylesheet, the order the browser app loads them in
      const assets = found && route.slug !== 'home' ? `${await loadServiceAssets(manifestFile)}\n  ` : '';
      // an unknown address is rendered again by the browser from its own URL, so it gets no hydration data
      const state = found ? `<script id="__SSR_DATA__" type="application/json">${json(data)}</script>` : '';
      // replacer functions: "$" in page text (prices) must not be read as a replace pattern
      let html = template;
      if (/<title/.test(out.head)) html = html.replace(/\s*<title>[^<]*<\/title>/, '');
      html = html
        .replace('<!--ssr-head-->', () => head)
        .replace('</head>', () => `  ${assets}</head>`)
        .replace('<!--ssr-html-->', () => out.html)
        .replace('<!--ssr-data-->', () => state);
      if (key && found && version === startVersion) cache.set(key, { at: Date.now(), html });
      return send(res, html, found ? 200 : 404);
    } catch (err) {
      // e.g. the database is briefly unreachable, or dist-ssr is missing: the browser renders the page as before
      if (!template) return next(err);
      console.error(`SSR not possible for ${req.path}:`, err.message);
      return send(res, template);
    }
  };
}
