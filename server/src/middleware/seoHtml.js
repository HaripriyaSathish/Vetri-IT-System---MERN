// Server-rendered SEO basics: the built index.html is the same empty shell for every URL, so crawlers that
// don't run JavaScript saw no page title, meta description or H1. Before sending the shell, this fills in
// the page's own <title>, meta description, canonical, Open Graph tags and an <h1> (the hero title), all
// read from the database (Admin → SEO for the meta, the page's Hero section for the H1).
// The client removes the [data-ssr] head tags on start (main.jsx) and React replaces #root's content,
// so nothing is duplicated once the app runs.
import fs from 'fs';
import pool from '../config/db.js';

const SITE_URL = 'https://vetriitsystems.com';
// public URL path -> page slug where they differ (see client/src/lib/sectionTypes.js)
const PATH_TO_SLUG = { '': 'home', 'graphic-design-services': 'graphic-designing' };
const OLD_PATHS = { 'graphic-designing': 'graphic-design-services' }; // moved pages: permanent redirect
const TTL = 60 * 1000; // admin edits show up within a minute
const cache = new Map();

// Same srcset the client builds for the hero <img> (client/src/lib/media.js imageSrcSet, width 2000),
// so the browser reuses the preloaded file instead of downloading it twice.
const IMAGE_WIDTHS = [160, 320, 480, 640, 900, 1200, 1400, 1920];
const imageSrcSet = (url, width) => {
  const max = Math.min(width * 2, 1920);
  const list = IMAGE_WIDTHS.filter((w) => w <= max);
  if (!list.length || list[list.length - 1] < Math.min(width, 1920)) list.push(IMAGE_WIDTHS.find((w) => w >= Math.min(width, 1920)));
  return list.map((w) => `${url}?w=${w} ${w}w`).join(', ');
};

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const parse = (v) => (typeof v === 'string' ? JSON.parse(v) : v) || {};

async function pageSeo(slug) {
  const hit = cache.get(slug);
  if (hit && Date.now() - hit.at < TTL) return hit.data;
  const [[page]] = await pool.query('SELECT meta_title, meta_description FROM pages WHERE slug = ?', [slug]);
  let data = null;
  if (page) {
    const [[hero]] = await pool.query("SELECT content FROM sections WHERE page_slug = ? AND section_key = 'hero' AND is_active = 1", [slug]);
    const heroContent = hero ? parse(hero.content) : {};
    data = {
      title: page.meta_title, description: page.meta_description, h1: heroContent.title || '',
      // homepage banner = the largest thing on screen (LCP): preload it from the HTML
      heroImage: slug === 'home' && /^\/media\/[^?]+\.(png|jpe?g|webp)$/i.test(heroContent.background?.url || '') ? heroContent.background.url : '',
    };
  }
  cache.set(slug, { at: Date.now(), data });
  return data;
}

export function seoHtml(indexFile) {
  let template;
  let templateMtime = 0;
  return async (req, res, next) => {
    try {
      // re-read after a new client build (index.html changes its asset hashes)
      const { mtimeMs } = fs.statSync(indexFile);
      if (mtimeMs !== templateMtime) { template = fs.readFileSync(indexFile, 'utf8'); templateMtime = mtimeMs; }
      const clean = req.path.replace(/^\/+|\/+$/g, '');
      if (OLD_PATHS[clean]) return res.redirect(301, `/${OLD_PATHS[clean]}`);
      const slug = PATH_TO_SLUG[clean] ?? clean;
      // "/" is the home page; "/home" or nested paths are not real pages
      const isPage = clean === '' || (slug !== 'home' && !slug.includes('/'));
      const seo = isPage ? await pageSeo(slug) : null;
      if (!seo) return res.sendFile(indexFile); // admin, unknown pages: the plain shell
      // same form as the client's canonical (Common.jsx Seo): no trailing slash except the homepage
      const canonical = clean ? `${SITE_URL}/${clean}` : `${SITE_URL}/`;
      const head = [
        seo.description && `<meta name="description" content="${esc(seo.description)}" data-ssr />`,
        `<link rel="canonical" href="${esc(canonical)}" data-ssr />`,
        seo.title && `<meta property="og:title" content="${esc(seo.title)}" data-ssr />`,
        seo.description && `<meta property="og:description" content="${esc(seo.description)}" data-ssr />`,
        `<meta property="og:url" content="${esc(canonical)}" data-ssr />`,
        // start the page's data and hero banner downloads with the HTML instead of after the JavaScript runs
        `<link rel="preload" href="/api/pages/${esc(slug)}" as="fetch" crossorigin="anonymous" />`,
        '<link rel="preload" href="/api/site" as="fetch" crossorigin="anonymous" />',
        seo.heroImage && `<link rel="preload" as="image" href="${esc(seo.heroImage)}?w=2000" imagesrcset="${esc(imageSrcSet(seo.heroImage, 2000))}" imagesizes="100vw" fetchpriority="high" />`,
      ].filter(Boolean).join('\n    ');
      let html = template;
      if (seo.title) html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(seo.title)}</title>`);
      html = html.replace('</title>', `</title>\n    ${head}`);
      // shown only until the app starts (React replaces #root's content)
      if (seo.h1) {
        html = html.replace('<div id="root"></div>', `<div id="root"><h1 style="margin:0;padding:38vh 16px 0;color:#002673;font:800 clamp(24px,4vw,40px)/1.2 'Plus Jakarta Sans',system-ui,sans-serif;text-align:center">${esc(seo.h1)}</h1></div>`);
      }
      res.set('Cache-Control', 'no-cache').type('html').send(html);
    } catch (err) {
      next(err);
    }
  };
}
