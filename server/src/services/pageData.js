// Page and site data from the database. Shared by the public API (publicController.js) and
// server-side rendering (middleware/ssr.js), so the API, the HTML and the browser always use the same content.
import pool from '../config/db.js';

const active = async (table) => (await pool.query(`SELECT * FROM ${table} WHERE is_active = 1 ORDER BY sort_order, id`))[0];

// Global data for header/footer: settings + nav lists
export async function getSiteData() {
  const [[row]] = await pool.query("SELECT value FROM settings WHERE setting_key = 'site'");
  const services = await active('services');
  const solutions = await active('solutions');
  return {
    settings: row?.value || {},
    services: services.map(({ slug, title, nav_label, nav_icon, link }) => ({ slug, title, nav_label, nav_icon, link })),
    solutions: solutions.map(({ slug, tab_label, title }) => ({ slug, tab_label, title })),
  };
}

// Page meta + ordered active sections + collections the sections need (null when the page does not exist)
export async function getPageData(slug) {
  const [[page]] = await pool.query('SELECT * FROM pages WHERE slug = ?', [slug]);
  const [sections] = await pool.query(
    'SELECT section_key, content FROM sections WHERE page_slug = ? AND is_active = 1 ORDER BY sort_order', [slug]);
  if (!page && !sections.length) return null;

  const keys = sections.map((s) => s.section_key);
  const data = { page: page || { slug }, sections };
  // home "Our Services" cards; menu-only services (show_on_home = 0) stay in the dropdown
  if (keys.includes('services')) data.services = (await active('services')).filter((s) => s.show_on_home !== 0);
  if (keys.includes('solutions')) data.solutions = await active('solutions');
  return data;
}
