// Icon cards (services, why choose, industries). Its own small module because the homepage uses it too:
// importing it from ServiceSections.jsx pulled that whole module (forms, pricing, carousels...) into the
// homepage bundle. ServiceSections re-exports it, so service pages are unchanged.
import { Icon, Reveal, SectionHead } from '../common/Common';
import '../../styles/service.css'; // card styles; ships with the homepage bundle

/* ---------- Icon cards (services, why choose) ---------- */
// "tiles" layout (Website Development › Our Services): the colourful wave cards from the home
// "Why Choose" section — white top with icon + title, gradient panel with a wavy edge below
function IconTiles({ c }) {
  const items = c.items || [];
  return (
    <section className="section wtiles-section">
      <span className="wtiles__orb" aria-hidden="true" />
      <div className="container">
        <SectionHead c={c} />
        <div className={`wtiles wtiles--${items.length}`}>
          {items.map((it, i) => (
            <Reveal key={it.title} as="article" className="wtile" style={{ '--i': i }}>
              <span className="wtile__icon"><Icon name={it.icon} size={28} /></span>
              <h3>{it.title}</h3>
              <p>{it.description}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function IconCards({ c }) {
  if (c.layout === 'tiles') return <IconTiles c={c} />;
  return (
    <section className="section">
      <div className="container">
        <SectionHead c={c} />
        <div className={`svc-cards svc-cards--${(c.items || []).length} stagger`}>
          {(c.items || []).map((it, i) => (
            <Reveal key={it.title} className="svc-card tilt">
              <span className="svc-card__no" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <span className="icon-box icon-box--lg"><Icon name={it.icon} size={24} /></span>
              <h3>{it.title}</h3>
              <p>{it.description}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
