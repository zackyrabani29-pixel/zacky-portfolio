import { GraduationCap, School, MapPin, Compass } from 'lucide-react';
import { useLanguage } from '../lib/i18n.jsx';
import Reveal from '../components/Reveal.jsx';

export default function EducationSection() {
  const { t } = useLanguage();

  return (
    <section id="education" className="section bg-dots">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <span className="section-watermark" aria-hidden="true">
              {t.education.watermark}
            </span>
            <span className="section-eyebrow mint">{t.education.eyebrow}</span>
            <h2 className="section-title">
              {t.education.title}{' '}
              <span className="accent-italic">{t.education.titleAccent}</span>
            </h2>
          </div>
        </Reveal>

        <div className="edu-grid">
          <Reveal delay={60}>
            <article className="card card-interactive edu-card-main" style={{ height: '100%' }}>
              <span className="tag tag-solid-sky" style={{ alignSelf: 'flex-start' }}>
                <GraduationCap size={14} strokeWidth={2.5} />
                {t.education.universityLabel}
              </span>

              <div className="edu-header">
                <div className="edu-logo-frame">
                  <img
                    src="/assets/unpam-logo.jpg"
                    alt="Universitas Pamulang official logo"
                    loading="lazy"
                  />
                </div>
                <div>
                  <h3 className="edu-school-name">{t.education.universityName}</h3>
                  <p className="edu-major">
                    {t.education.majorLabel}: {t.education.majorValue}
                  </p>
                </div>
              </div>

              <div className="edu-journey-strip">
                <MapPin size={16} strokeWidth={2.5} />
                <span>{t.education.locationTag}</span>
                <span aria-hidden="true">•</span>
                <Compass size={16} strokeWidth={2.5} />
                <span>{t.education.journeyNote}</span>
              </div>
            </article>
          </Reveal>

          <Reveal delay={130}>
            <article className="card card-interactive edu-card-hs" style={{ height: '100%' }}>
              <span className="tag tag-white" style={{ background: 'var(--color-white)', alignSelf: 'flex-start' }}>
                <School size={14} strokeWidth={2.5} />
                {t.education.hsLabel}
              </span>
              <div className="edu-header edu-header-hs">
                <div
                  className="edu-logo-frame edu-logo-placeholder"
                  role="img"
                  aria-label={t.education.hsLogoAlt}
                >
                  <School size={30} strokeWidth={2.2} aria-hidden="true" />
                </div>
                <h3>{t.education.hsTitle}</h3>
              </div>
              <p>{t.education.hsDesc}</p>
            </article>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
