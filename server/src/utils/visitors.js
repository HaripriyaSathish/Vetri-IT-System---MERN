// Website visitor counting (Admin › Website Visitors).
// The browser sends a random visitor id it keeps in localStorage plus the page path; we store
// one row per visitor per day and one row per page per day. No IP address or personal data.
import pool, { dialect } from '../config/db.js';

const TZ = 'Asia/Kolkata';
const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
export const dayKey = (d = new Date()) => fmt.format(d); // 'YYYY-MM-DD' in India time

// "YYYY-MM-DD" arithmetic on calendar days (UTC noon avoids DST edge cases)
const toDate = (key) => new Date(`${key}T12:00:00Z`);
const addDays = (key, n) => { const d = toDate(key); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const weekStart = (key) => addDays(key, -((toDate(key).getUTCDay() + 6) % 7)); // Monday
const monthKey = (key) => key.slice(0, 7);

// insert or +1 on the same day (MySQL and PostgreSQL syntax differ)
const bump = (table, keyCols, values) => {
  const cols = [...keyCols, 'views'];
  const ph = cols.map(() => '?').join(', ');
  const sql = dialect === 'postgres'
    ? `INSERT INTO ${table} (${cols.join(', ')}) VALUES (${ph}) ON CONFLICT (${keyCols.join(', ')}) DO UPDATE SET views = ${table}.views + 1`
    : `INSERT INTO ${table} (${cols.join(', ')}) VALUES (${ph}) ON DUPLICATE KEY UPDATE views = views + 1`;
  return pool.query(sql, [...values, 1]);
};

const BOT = /bot|crawl|spider|slurp|headless|lighthouse|pingdom|preview|facebookexternalhit|whatsapp|monitor/i;

export async function recordVisit({ vid, path, ua }) {
  const visitor = String(vid || '').trim();
  let page = String(path || '/').split(/[?#]/)[0].slice(0, 200) || '/';
  if (!/^[A-Za-z0-9-]{8,40}$/.test(visitor) || BOT.test(ua || '') || page.startsWith('/admin')) return false;
  if (!page.startsWith('/')) page = `/${page}`;
  const day = dayKey();
  await bump('visitor_days', ['visit_date', 'visitor_id'], [day, visitor]);
  await bump('page_view_days', ['visit_date', 'path'], [day, page]);
  return true;
}

// Totals + daily (30 days), weekly (12 weeks) and monthly (12 months) series and top pages
export async function visitorStats() {
  const today = dayKey();
  const since = addDays(today, -400);
  const [rows] = await pool.query('SELECT visit_date, visitor_id, views FROM visitor_days WHERE visit_date >= ?', [since]);
  const [[{ first }]] = await pool.query('SELECT MIN(visit_date) AS first FROM visitor_days');
  // lower-case aliases: PostgreSQL folds unquoted names to lower case
  const [[{ all_views: allViews, all_visitors: allVisitors }]] = await pool.query('SELECT COALESCE(SUM(views), 0) AS all_views, COUNT(DISTINCT visitor_id) AS all_visitors FROM visitor_days');

  // bucket key -> { visitors: Set, views }
  const group = (keyOf, keys) => {
    const map = new Map(keys.map((k) => [k, { visitors: new Set(), views: 0 }]));
    for (const r of rows) {
      const b = map.get(keyOf(r.visit_date));
      if (b) { b.visitors.add(r.visitor_id); b.views += Number(r.views) || 0; }
    }
    return [...map].map(([key, b]) => ({ key, visitors: b.visitors.size, views: b.views }));
  };
  const range = (from, to) => {
    const b = { visitors: new Set(), views: 0 };
    for (const r of rows) if (r.visit_date >= from && r.visit_date <= to) { b.visitors.add(r.visitor_id); b.views += Number(r.views) || 0; }
    return { visitors: b.visitors.size, views: b.views };
  };

  const days = Array.from({ length: 30 }, (_, i) => addDays(today, i - 29));
  const thisWeek = weekStart(today);
  const weeks = Array.from({ length: 12 }, (_, i) => addDays(thisWeek, (i - 11) * 7));
  const months = Array.from({ length: 12 }, (_, i) => {
    const d = toDate(`${monthKey(today)}-15`); d.setUTCMonth(d.getUTCMonth() + i - 11); return d.toISOString().slice(0, 7);
  });

  const [pages] = await pool.query(
    'SELECT path, SUM(views) AS views FROM page_view_days WHERE visit_date >= ? GROUP BY path ORDER BY SUM(views) DESC LIMIT 10', [addDays(today, -29)]);

  return {
    today,
    tracking_since: first || null,
    summary: {
      today: range(today, today),
      yesterday: range(addDays(today, -1), addDays(today, -1)),
      this_week: range(thisWeek, today),
      last_7_days: range(addDays(today, -6), today),
      this_month: range(`${monthKey(today)}-01`, today),
      last_30_days: range(addDays(today, -29), today),
      all_time: { visitors: Number(allVisitors) || 0, views: Number(allViews) || 0 },
    },
    daily: group((d) => d, days),
    weekly: group(weekStart, weeks),
    monthly: group(monthKey, months),
    top_pages: pages.map((p) => ({ path: p.path, views: Number(p.views) || 0 })),
  };
}
