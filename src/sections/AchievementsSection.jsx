import { Award, ZoomIn, ShieldCheck } from 'lucide-react';
import { ACHIEVEMENTS_DATA } from '../data/content.js';
import { useLanguage } from '../lib/i18n.jsx';
import Reveal from '../components/Reveal.jsx';

export default function AchievementsSection({ onOpenCert }) {
  const { lang, t } = useLanguage();

  return (
    <section id="achievements" className="section">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <span className="section-watermark" aria-hidden="true">
              {t.achievements.watermark}
            </span>
            <span className="section-eyebrow sky">{t.achievements.eyebrow}</span>
            <h2 className="section-title">
              {t.achievements.title}{' '}
              <span className="accent-italic">{t.achievements.titleAccent}</span>
            </h2>
            <p className="section-subtitle">{t.achievements.subtitle}</p>
          </div>
        </Reveal>

        <div className="achievements-grid">
          {ACHIEVEMENTS_DATA.map((item, idx) => (
            <Reveal key={item.id} delay={idx * 75}>
              <article className="card card-interactive achievement-card" style={{ height: '100%' }}>
                <div className="cert-media">
                  {item.image ? (
                    <>
                      <img
                        src={item.image}
                        alt={lang === 'id' ? item.imageAltId : item.imageAltEn}
                        loading="lazy"
                      />
                      <button
                        type="button"
                        className="cert-zoom-btn"
                        onClick={() => onOpenCert(item)}
                      >
                        <ZoomIn size={14} strokeWidth={2.5} />
                        {t.achievements.viewCert}
                      </button>
                    </>
                  ) : (
                    <div className="cert-media-placeholder">
                      <div className="cert-medal-ring">
                        <Award size={32} strokeWidth={2.3} />
                      </div>
                      <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.02rem' }}>
                        {t.achievements.noImageTitle}
                      </strong>
                    </div>
                  )}
                </div>

                <div className="achievement-body">
                  <span className={`tag tag-solid-${item.accent}`} style={{ alignSelf: 'flex-start' }}>
                    {lang === 'id' ? item.typeId : item.typeEn}
                  </span>

                  <h3 className="achievement-title">
                    {lang === 'id' ? item.titleId : item.titleEn}
                  </h3>

                  <p className="achievement-issuer">
                    {lang === 'id' ? item.issuerId : item.issuerEn}
                  </p>

                  <p className="achievement-desc">
                    {lang === 'id' ? item.descId : item.descEn}
                  </p>

                  {(lang === 'id' ? item.privacyNoteId : item.privacyNoteEn) && (
                    <p
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        fontSize: '0.76rem',
                        fontFamily: 'var(--font-mono)',
                        color: 'var(--color-ink-muted)',
                      }}
                    >
                      <ShieldCheck size={14} style={{ flexShrink: 0 }} />
                      {lang === 'id' ? item.privacyNoteId : item.privacyNoteEn}
                    </p>
                  )}

                  <div className="achievement-meta-row">
                    {(lang === 'id' ? item.metaId : item.metaEn).map((meta) => (
                      <span key={meta} className="tag">
                        {meta}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
