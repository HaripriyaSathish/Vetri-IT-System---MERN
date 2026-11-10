import { Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Header from './Header';
import Footer from './Footer';
import FloatingActions from './FloatingActions';
import { ScrollProgress, useTilt } from '../common/Motion';
import api from '../../lib/api';
import '../../styles/site.css';
import '../../styles/footer.css';
import '../../styles/motion.css';
import '../../styles/cards-motion.css';

const VISITOR_KEY = 'vis_vid';
const visitorId = () => {
  try {
    let id = localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id = crypto.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
      localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch { return null; } // storage blocked: not counted
};
let lastTracked = '';
const trackVisit = (path) => {
  const vid = visitorId();
  if (!vid || path === lastTracked) return; // StrictMode / re-render guard
  lastTracked = path;
  api.post('/visit', { vid, path }).catch(() => {});
};

export default function SiteLayout() {
  const { pathname, hash } = useLocation();
  // instant, so the smooth-scroll setting doesn't glide past (and reveal) every section of the new page.
  // A link like "/#services" lands on that section once the page content has loaded.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (!hash) return;
    let tries = 0;
    const timer = setInterval(() => {
      const el = document.querySelector(hash);
      if (el || ++tries > 30) { clearInterval(timer); el?.scrollIntoView({ behavior: 'smooth' }); }
    }, 100);
    return () => clearInterval(timer);
  }, [pathname, hash]);
  // website visitor count (Admin › Website Visitors): a random id kept in this browser + the page path
  useEffect(() => { trackVisit(pathname); }, [pathname]);
  useTilt();
  return (
    <>
      <ScrollProgress />
      <Header />
      {/* keyed by path so each page mounts fresh and its reveal animations replay on navigation */}
      <main className="site-main" key={pathname}><Outlet /></main>
      <Footer />
      <FloatingActions />
    </>
  );
}
