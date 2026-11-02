import { Check, Lock, Users, Search, PenLine, Play, Instagram, Facebook, Linkedin, Youtube, TrendingUp } from 'lucide-react';
import { Reveal, CountUp, SectionHead } from '../common/Common';
import '../../styles/digital-work.css';

// "Our Work" on the Digital Marketing page: project cards with live-drawn mockups instead of screenshots
const HEAD = {
  eyebrow: 'Our Work', title: 'Digital Marketing Projects', highlight: 'Projects',
  description: 'Key digital marketing projects and the results we’ve delivered for our clients.',
};

const PROJECTS = [
  {
    key: 'keywords', path: 'keyword-research', title: 'Keyword Research & Mapping',
    description: 'Identifying high-value keywords and mapping them to the right pages for better search visibility.',
    features: ['Keyword Discovery & Analysis', 'Search Intent Mapping', 'Keyword-to-Page Mapping', 'Priority & Opportunity Selection'],
    stat: '20+', statLabel: 'Projects',
  },
  {
    key: 'content', path: 'seo-content', title: 'SEO-Ready Content Creation',
    description: 'Creating high-quality, search-optimized content that attracts the right audience and improves rankings.',
    features: ['SEO-Friendly Content Writing', 'Keyword Integration (Natural)', 'Engaging & Informative Copy', 'Service & Location Pages'],
    stat: '20+', statLabel: 'Projects',
  },
  {
    key: 'seo', path: 'seo-optimization', title: 'On-Page & Technical SEO (SEO + GSC)',
    description: 'Complete website optimization with Google Search Console setup, technical fixes and ongoing performance monitoring.',
    features: ['On-Page SEO Optimization', 'Technical SEO Checks & Fixes', 'GSC Setup & Monitoring', 'Indexing & Performance Review'],
    stat: '20+', statLabel: 'Projects',
  },
  {
    key: 'social', path: 'social-media', title: 'Social Media Content & Management',
    description: 'Consistent and brand-focused social media content that builds visibility and engages your audience.',
    features: ['Monthly Content Planning', 'Static Posts & Carousels', 'Reels & Short Videos', 'Festival & Event Creatives', 'Monthly Performance Report'],
    stat: '15+', statLabel: 'Brands',
  },
];

const KEYWORDS = [['diagnostic tests near me', '12,100', 'High'], ['blood test in chennai', '8,900', 'High'], ['full body checkup', '6,600', 'Medium']];

function KeywordMock() {
  return (
    <div className="dwork__screen dwork__kw">
      <strong className="dwork__screen-title">Keyword Research &amp; Mapping</strong>
      <div className="dwork__kw-row dwork__kw-row--head"><span>Keyword</span><span>Volume</span><span>Priority</span></div>
      {KEYWORDS.map(([k, v, p], i) => (
        <div key={k} className="dwork__kw-row" style={{ '--r': i }}>
          <span>{k}</span><span>{v}</span><span className={`dwork__prio dwork__prio--${p.toLowerCase()}`}>{p}</span>
        </div>
      ))}
      <span className="dwork__float dwork__float--search"><Search size={20} /><i /></span>
    </div>
  );
}

function ContentMock() {
  return (
    <div className="dwork__screen dwork__doc">
      <strong className="dwork__screen-title">SEO-Ready Content</strong>
      <div className="dwork__doc-body">
        <div className="dwork__doc-text">
          <span className="dwork__tag">H1</span><i className="dwork__line" style={{ '--w': '92%', '--d': 0 }} /><i className="dwork__line" style={{ '--w': '70%', '--d': 1 }} />
          <span className="dwork__tag">H2</span><i className="dwork__line" style={{ '--w': '86%', '--d': 2 }} /><i className="dwork__line" style={{ '--w': '60%', '--d': 3 }} />
        </div>
        <div className="dwork__doc-img"><span className="dwork__sun" /><span className="dwork__hill" /><span className="dwork__hill dwork__hill--2" /></div>
      </div>
      <span className="dwork__float dwork__float--pen"><PenLine size={20} /></span>
    </div>
  );
}

const GSC = [['Total Clicks', '12.4K'], ['Impressions', '428K'], ['Avg. CTR', '2.9%'], ['Avg. Position', '18.4']];

function SeoMock() {
  return (
    <div className="dwork__screen dwork__gsc">
      <strong className="dwork__screen-title"><TrendingUp size={15} />Search Console</strong>
      <div className="dwork__gsc-kpis">
        {GSC.map(([l, v]) => <span key={l}><small>{l}</small><b>{v}</b></span>)}
      </div>
      <svg className="dwork__gsc-chart" viewBox="0 0 240 60" preserveAspectRatio="none" aria-hidden="true">
        <path className="dwork__gsc-line dwork__gsc-line--2" d="M0 50 L20 46 L40 48 L60 40 L80 44 L100 36 L120 40 L140 30 L160 34 L180 26 L200 30 L220 20 L240 22" pathLength="100" />
        <path className="dwork__gsc-line" d="M0 44 L20 40 L40 42 L60 30 L80 34 L100 24 L120 28 L140 18 L160 22 L180 12 L200 16 L220 6 L240 2" pathLength="100" />
      </svg>
    </div>
  );
}

const SOCIAL = [Instagram, Facebook, Linkedin, Youtube];

function SocialMock() {
  return (
    <div className="dwork__screen dwork__social">
      <div className="dwork__posts">
        <span className="dwork__post dwork__post--1"><i /><i /></span>
        <span className="dwork__post dwork__post--2"><Play size={18} fill="currentColor" /></span>
        <span className="dwork__post dwork__post--3"><b>Festival</b></span>
        <span className="dwork__post dwork__post--4"><i /><i /></span>
      </div>
      <div className="dwork__platforms">
        {SOCIAL.map((Ico, i) => <span key={i} style={{ '--i': i }}><Ico size={16} /></span>)}
      </div>
    </div>
  );
}

const MOCKS = { keywords: KeywordMock, content: ContentMock, seo: SeoMock, social: SocialMock };

export default function DigitalWork() {
  return (
    <section className="section dwork-section" id="our-work">
      <span className="dwork__orb" aria-hidden="true" />
      <div className="container">
        <SectionHead c={HEAD} />
        <div className="dwork">
          {PROJECTS.map((p, i) => {
            const Mock = MOCKS[p.key];
            return (
              <Reveal key={p.key} as="article" className={`dwork__card dwork__card--${p.key}`} style={{ '--i': i }}>
                <div className="dwork__chrome" aria-hidden="true">
                  <span className="dwork__dots"><i /><i /><i /></span>
                  <span className="dwork__url"><Lock size={11} />vetri / {p.path}</span>
                </div>
                <div className="dwork__stage">
                  <div className="dwork__mock" aria-hidden="true"><Mock /></div>
                  <ul className="dwork__list">
                    {p.features.map((f) => <li key={f}><span><Check size={12} strokeWidth={3} /></span>{f}</li>)}
                  </ul>
                </div>
                <div className="dwork__foot">
                  <div className="dwork__copy">
                    <h3>{p.title}</h3>
                    <p>{p.description}</p>
                  </div>
                  <div className="dwork__stat">
                    <Users size={22} />
                    <span><strong><CountUp value={p.stat} /></strong><small>{p.statLabel}</small></span>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
