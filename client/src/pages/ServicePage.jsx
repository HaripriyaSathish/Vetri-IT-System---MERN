import { Fragment, useEffect, useState } from 'react';
import api from '../lib/api';
import { SERVICE_SECTION_TYPES } from '../lib/sectionTypes';
import { Seo } from '../components/common/Common';
import Cta from '../components/home/Cta';
import {
  PageHero, StatsStrip, ClientGrid, Journey, Capabilities, Pricing, Brochure, IconCards, Chips, FaqList, EnquiryCta, Offerings,
} from '../components/service/ServiceSections';
import { ProductShowcase, Ecosystem, SplitFeature } from '../components/service/ProductSections';
import { SplitHero, Leaders, MissionVision } from '../components/service/AboutSections';
import { ContactBlock, OfficeMap } from '../components/service/ContactSections';
import { Portfolio, CaseStudies, CtaBand } from '../components/service/ProjectSections';
import DigitalWork from '../components/service/DigitalWork';
import ComingSoon from './ComingSoon';
import '../styles/service.css';
import '../styles/products.css';
import '../styles/about.css';
import '../styles/about-motion.css';
import '../styles/contact.css';
import '../styles/design.css';
import '../styles/projects.css';
import '../styles/client-carousel.css';

// section type -> component. Order & visibility come from the admin panel.
const registry = {
  hero: PageHero, stats: StatsStrip, clients: ClientGrid, journey: Journey, capabilities: Capabilities,
  pricing: Pricing, brochure: Brochure, cta: Cta, cards: IconCards, chips: Chips, faq: FaqList, enquiry: EnquiryCta,
  products: ProductShowcase, ecosystem: Ecosystem, split: SplitFeature, leaders: Leaders, mission: MissionVision,
  contact: ContactBlock, map: OfficeMap, offerings: Offerings,
  portfolio: Portfolio, casestudies: CaseStudies, ctaband: CtaBand,
};

// Per-page extras on top of the admin content: an animated cartoon hero (used when the admin hero
// has no art of its own) and fixed sections inserted after a given section key
const PAGE_EXTRAS = {
  'website-development': { clientsLayout: 'carousel' },
  'digital-marketing': {
    heroArt: 'marketing',
    heroArtAlt: 'Digital marketer promoting a business with SEO, search ads, social media and analytics',
    // "Our Work" showcase goes after the Packages section (falls back to after Our Services if Packages is hidden)
    after: { packages: DigitalWork, services: DigitalWork },
  },
};

// Shared section-based page: About, Contact, Vetri Products and the Our Expertise pages
export default function ServicePage({ slug, title }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    setData(null);
    setError(false);
    api.get(`/pages/${slug}`).then((r) => setData(r.data)).catch(() => setError(true));
  }, [slug]);

  if (error) return <ComingSoon title={title} />;
  if (!data) return <div className="page-state page-state--loading"><span className="loader" /></div>;

  const extras = PAGE_EXTRAS[slug] || {};
  // each extra section is shown once, after the first of its listed keys that is on the page
  const shown = new Set();
  const afterFor = (key) => {
    const After = extras.after?.[key];
    if (!After || shown.has(After)) return null;
    const keys = Object.keys(extras.after).filter((k) => extras.after[k] === After);
    const present = keys.find((k) => data.sections.some((s) => s.section_key === k));
    if (present !== key) return null;
    shown.add(After);
    return After;
  };
  return (
    <div className={`service-page service-page--${slug}`}>
      <Seo page={data.page} />
      {data.sections.map(({ section_key, content }) => {
        const type = SERVICE_SECTION_TYPES[section_key];
        let c = content || {};
        if (type === 'hero' && extras.heroArt && !c.art) c = { ...c, align: 'split', art: extras.heroArt, art_alt: extras.heroArtAlt };
        if (type === 'clients' && extras.clientsLayout && !c.layout) c = { ...c, layout: extras.clientsLayout };
        const Section = type === 'hero' && c.align === 'split' ? SplitHero : registry[type];
        const After = afterFor(section_key);
        return (
          <Fragment key={section_key}>
            {Section && <Section c={c} data={data} page={data.page} />}
            {After && <After />}
          </Fragment>
        );
      })}
    </div>
  );
}
