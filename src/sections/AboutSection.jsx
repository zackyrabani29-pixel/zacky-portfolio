import { GraduationCap, MapPin, User, Code2, Database, Sparkles, Brain } from 'lucide-react';
import { useLanguage } from '../lib/i18n.jsx';
import Reveal from '../components/Reveal.jsx';

export default function AboutSection({ aboutOverride }) {
  const { lang, t } = useLanguage();

  const renderHighlighted = (paragraph, idx) => {
    if (idx === 0) {
      const terms = [
        { phrase: 'Universitas Pamulang, Kampus Serang', cls: 'sky' },
        { phrase: 'Data Science', cls: '' },
        { phrase: 'Data Analytics', cls: 'mint' },
        { phrase: 'Artificial Intelligence', cls: 'pink' },
      ];
      return highlightText(paragraph, terms);
    }
    return paragraph;
  };

  function highlightText(text, terms) {
    let parts = [text];
    terms.forEach(({ phrase, cls }) => {
      parts = parts.flatMap((part, i) => {
        if (typeof part !== 'string') return [part];
        const split = part.split(phrase);
        if (split.length === 1) return [part];
        const out = [];
        split.forEach((seg, j) => {
          if (seg) out.push(seg);
          if (j < split.length - 1) {
            out.push(
              <span key={`${phrase}-${i}-${j}`} className={`about-highlight ${cls}`.trim()}>
                {phrase}
              </span>,
            );
          }
        });
        return out;
      });
    });
    return parts;
  }

  const paragraphs = aboutOverride
    ? aboutOverride.split(/\n\n+/).filter(Boolean)
    : t.about.paragraphs;

  const factIcons = [User, GraduationCap, MapPin];

  return (
    <section id="about" className="section">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <span className="section-watermark" aria-hidden="true">
              {t.about.watermark}
            </span>
            <span className="section-eyebrow pink">{t.about.eyebrow}</span>
            <h2 className="section-title">
              {t.about.title}{' '}
              <span className="accent-italic">{t.about.titleAccent}</span>
            </h2>
          </div>
        </Reveal>

        <div className="about-grid">
          <Reveal delay={60}>
            <article className="card about-card" style={{ height: '100%' }}>
              <div className="about-prose">
                {paragraphs.map((p, idx) => (
                  <p key={idx}>{renderHighlighted(p, idx)}</p>
                ))}
              </div>

              <div className="about-tags">
                {t.about.tags.map((tag, idx) => {
                  const tones = ['tag-solid-yellow', 'tag-solid-sky', 'tag-solid-pink', 'tag-solid-mint'];
                  return (
                    <span key={tag} className={`tag ${tones[idx % tones.length]}`}>
                      {tag}
                    </span>
                  );
                })}
              </div>
            </article>
          </Reveal>

          <Reveal delay={130}>
            <aside className="card about-side-card" style={{ height: '100%' }}>
              <div className="about-orbit-art" aria-hidden="true">
                <div className="orbit-ring" style={{ width: '132px', height: '132px' }} />
                <div className="orbit-ring" style={{ width: '210px', height: '210px' }} />

                <div className="orbit-core">Z</div>

                <div
                  className="orbit-node anim-float"
                  style={{ top: '18px', left: '22%', background: 'var(--color-sky)' }}
                >
                  <Database size={16} strokeWidth={2.5} />
                </div>
                <div
                  className="orbit-node anim-float-alt"
                  style={{ top: '28%', right: '14%', background: 'var(--color-pink)' }}
                >
                  <Brain size={16} strokeWidth={2.5} />
                </div>
                <div
                  className="orbit-node anim-float"
                  style={{ bottom: '20px', left: '18%', background: 'var(--color-mint)' }}
                >
                  <Code2 size={16} strokeWidth={2.5} />
                </div>
                <div
                  className="orbit-node anim-float-alt"
                  style={{ bottom: '22px', right: '20%', background: 'var(--color-yellow)' }}
                >
                  <Sparkles size={16} strokeWidth={2.5} />
                </div>
              </div>

              <div style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: '0.78rem', fontWeight: 700 }}>
                {t.about.orbitCaption}
              </div>

              <div className="about-fact-list">
                {t.about.facts.map((fact, idx) => {
                  const Icon = factIcons[idx] || User;
                  return (
                    <div key={`${lang}-${fact.label}`} className="about-fact">
                      <Icon size={17} strokeWidth={2.4} style={{ flexShrink: 0, marginTop: 2 }} />
                      <div>
                        <div style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: 'var(--color-ink-muted)' }}>
                          {fact.label}
                        </div>
                        <div>{fact.value}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </aside>
          </Reveal>
        </div>

        <Reveal delay={180}>
          <div className="stats-row">
            {t.about.stats.map((item) => (
              <div key={item.label} className={`stat-card ${item.color}`}>
                <span className="stat-number">{item.num}</span>
                <span className="stat-label">{item.label}</span>
                <span className="stat-meta">{item.meta}</span>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
