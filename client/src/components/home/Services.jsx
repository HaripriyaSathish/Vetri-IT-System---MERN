import { ArrowUpRight } from 'lucide-react';
import { SectionHead, Media, Reveal } from '../common/Common';
import SmartLink from '../common/SmartLink';
import DesignArt from '../service/DesignArt';
import '../../styles/design.css';

// services without a photo show an animated cartoon instead (Graphic Designing: designer at work)
const ART = { 'graphic-designing': 'hero' };

export default function Services({ c, data }) {
  const services = data.services || [];
  return (
    <section className="section section--tint" id="services">
      <div className="container">
        <SectionHead c={c} />
        <div className="services stagger">
          {services.map((s) => {
            // the image and arrow links carry this as real (visually hidden) text, so their anchor text isn't empty
            const anchor = s.link_title || `${s.title} services`;
            return (
            <Reveal key={s.id} className="service-card tilt">
              <SmartLink to={s.link} title={s.link_title} className="service-card__media">
                <span className="sr-only">{anchor}</span>
                {s.image?.url ? <Media m={s.image} width={800} sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 620px" /> : (
                  <span className="service-card__art"><DesignArt name={ART[s.slug] || 'hero'} label={s.title} /></span>
                )}
                {s.badge && <span className="service-card__badge"><i />{s.badge}</span>}
                {s.flow && (
                  <div className="service-card__flow">
                    <small>{c.flow_label || 'ENGINEERED FLOW'}</small>
                    <span>{s.flow}</span>
                  </div>
                )}
              </SmartLink>
              <div className="service-card__body">
                <div className="service-card__title">
                  <h3><SmartLink to={s.link} title={s.link_title}>{s.title}</SmartLink></h3>
                  <SmartLink to={s.link} title={s.link_title} className="round-btn">
                    <ArrowUpRight size={18} aria-hidden="true" /><span className="sr-only">{anchor}</span>
                  </SmartLink>
                </div>
                <p>{s.description}</p>
              </div>
            </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
