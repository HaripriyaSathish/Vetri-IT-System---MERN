import { useEffect, useState } from 'react';
import { Users, Eye, RefreshCw, CalendarDays, Table2, BarChart3, FileSpreadsheet } from 'lucide-react';
import api, { errMsg } from '../../lib/api';
import PageHeader from '../components/PageHeader';
import { downloadXlsx } from '../exportTable';

const PERIODS = [
  { key: 'daily', label: 'Daily', note: 'Last 30 days' },
  { key: 'weekly', label: 'Weekly', note: 'Last 12 weeks (Mon–Sun)' },
  { key: 'monthly', label: 'Monthly', note: 'Last 12 months' },
];

const D = (key) => new Date(`${key.length === 7 ? `${key}-01` : key}T12:00:00Z`);
const label = (period, key, long = false) => {
  if (period === 'monthly') return D(key).toLocaleDateString('en-IN', { month: long ? 'long' : 'short', year: long ? 'numeric' : '2-digit', timeZone: 'UTC' });
  if (period === 'weekly') {
    const end = new Date(D(key)); end.setUTCDate(end.getUTCDate() + 6);
    const f = (d) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });
    return long ? `${f(D(key))} – ${f(end)}` : f(D(key));
  }
  return D(key).toLocaleDateString('en-IN', long ? { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' } : { day: 'numeric', month: 'short', timeZone: 'UTC' });
};
const n = (v) => Number(v || 0).toLocaleString('en-IN');

// Unique visitors per period as bars (one axis); page views are in the tooltip and the table
function VisitorChart({ period, rows }) {
  const [hover, setHover] = useState(null);
  const max = Math.max(1, ...rows.map((r) => r.visitors));
  const step = max <= 5 ? 1 : Math.ceil(max / 4 / 5) * 5;
  const top = Math.ceil(max / step) * step;
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step);
  const every = rows.length > 14 ? 5 : rows.length > 8 ? 2 : 1; // x labels shown
  return (
    <div className="adm-vchart" onMouseLeave={() => setHover(null)}>
      <div className="adm-vchart__plot">
        {ticks.map((t) => <div key={t} className="adm-vchart__grid" style={{ bottom: `${(t / top) * 100}%` }}><span>{t}</span></div>)}
        <div className="adm-vchart__bars" style={{ gridTemplateColumns: `repeat(${rows.length}, 1fr)` }}>
          {rows.map((r, i) => (
            <button type="button" key={r.key} className={`adm-vchart__col${i === rows.length - 1 ? ' is-current' : ''}${hover === i ? ' is-hover' : ''}`}
              onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)}
              aria-label={`${label(period, r.key, true)}: ${r.visitors} visitors, ${r.views} page views`}>
              <i style={{ height: `${(r.visitors / top) * 100}%` }} />
            </button>
          ))}
        </div>
        {hover !== null && (
          <div className="adm-vchart__tip" style={{ left: `${((hover + 0.5) / rows.length) * 100}%` }}>
            <strong>{label(period, rows[hover].key, true)}</strong>
            <span><b>{n(rows[hover].visitors)}</b> visitors</span>
            <span><b>{n(rows[hover].views)}</b> page views</span>
          </div>
        )}
      </div>
      <div className="adm-vchart__x" style={{ gridTemplateColumns: `repeat(${rows.length}, 1fr)` }}>
        {rows.map((r, i) => <span key={r.key}>{(rows.length - 1 - i) % every === 0 ? label(period, r.key) : ''}</span>)}
      </div>
    </div>
  );
}

export default function Visitors() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [period, setPeriod] = useState('daily');
  const [table, setTable] = useState(false);
  const [loading, setLoading] = useState(false);

  const load = () => {
    setLoading(true);
    api.get('/admin/visitors').then((r) => { setData(r.data); setError(''); }).catch((e) => setError(errMsg(e))).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const s = data?.summary;
  const tiles = s && [
    { label: 'Today', v: s.today, sub: `Yesterday: ${n(s.yesterday.visitors)}` },
    { label: 'This week', v: s.this_week, sub: `Last 7 days: ${n(s.last_7_days.visitors)}` },
    { label: 'This month', v: s.this_month, sub: `Last 30 days: ${n(s.last_30_days.visitors)}` },
    { label: 'All time', v: s.all_time, sub: data.tracking_since ? `Since ${label('daily', data.tracking_since, true)}` : 'No visits yet' },
  ];
  const rows = data?.[period] || [];
  const p = PERIODS.find((x) => x.key === period);

  const exportPeriod = () => downloadXlsx(
    [{ key: 'period', label: p.label === 'Daily' ? 'Date' : p.label === 'Weekly' ? 'Week' : 'Month', width: 26 }, { key: 'visitors', label: 'Visitors', width: 12 }, { key: 'views', label: 'Page views', width: 12 }],
    [...rows].reverse().map((r) => ({ period: label(period, r.key, true), visitors: r.visitors, views: r.views })),
    `vis-visitors-${period}-${data.today}`, `${p.label} visitors`,
  );

  return (
    <div className="adm-page">
      <PageHeader icon={Users} title="Website Visitors" subtitle="How many people visit the website: daily, weekly and monthly (India time).">
        <button className="adm-btn adm-btn--soft" onClick={load} disabled={loading}><RefreshCw size={16} className={loading ? 'adm-spin' : ''} />Refresh</button>
      </PageHeader>

      {error && <div className="adm-card adm-empty"><p>{error}</p></div>}
      {!data && !error && <div className="adm-center"><span className="adm-spinner" /></div>}

      {data && (
        <>
          <div className="adm-vtiles">
            {tiles.map((t) => (
              <div key={t.label} className="adm-vtile">
                <span className="adm-vtile__label"><CalendarDays size={15} />{t.label}</span>
                <strong>{n(t.v.visitors)}</strong>
                <span className="adm-vtile__unit">visitors</span>
                <small><Eye size={13} />{n(t.v.views)} page views · {t.sub}</small>
              </div>
            ))}
          </div>

          <section className="adm-card">
            <div className="adm-card__head adm-vhead">
              <div>
                <h3>Visitors · {p.label}</h3>
                <small className="adm-muted">{p.note}. A visitor is counted once per day per browser; page views count every page opened.</small>
              </div>
              <div className="adm-vhead__ctrl">
                <div className="adm-pills">
                  {PERIODS.map((x) => <button key={x.key} className={`adm-pill${period === x.key ? ' active' : ''}`} onClick={() => setPeriod(x.key)}>{x.label}</button>)}
                </div>
                <button className="adm-icon-btn" onClick={() => setTable(!table)} title={table ? 'Show chart' : 'Show table'} aria-label={table ? 'Show chart' : 'Show table'}>{table ? <BarChart3 size={16} /> : <Table2 size={16} />}</button>
                <button className="adm-btn adm-btn--soft adm-btn--sm" onClick={exportPeriod}><FileSpreadsheet size={15} />Excel</button>
              </div>
            </div>
            {table ? (
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead><tr><th>{p.label === 'Daily' ? 'Date' : p.label === 'Weekly' ? 'Week' : 'Month'}</th><th>Visitors</th><th>Page views</th></tr></thead>
                  <tbody>{[...rows].reverse().map((r) => <tr key={r.key}><td>{label(period, r.key, true)}</td><td><strong>{n(r.visitors)}</strong></td><td>{n(r.views)}</td></tr>)}</tbody>
                </table>
              </div>
            ) : <VisitorChart period={period} rows={rows} />}
          </section>

          <section className="adm-card">
            <div className="adm-card__head"><h3>Most visited pages</h3><small className="adm-muted">Last 30 days</small></div>
            {!data.top_pages.length ? <div className="adm-empty"><Eye size={30} /><p>No page views yet. Visits appear here as soon as people open the website.</p></div> : (
              <ul className="adm-vpages">
                {data.top_pages.map((pg) => (
                  <li key={pg.path}>
                    <span className="adm-vpages__path">{pg.path === '/' ? 'Home ( / )' : pg.path}</span>
                    <span className="adm-vpages__bar"><i style={{ width: `${(pg.views / data.top_pages[0].views) * 100}%` }} /></span>
                    <b>{n(pg.views)}</b>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
