import { useState } from 'react';
import { Github, ExternalLink, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../lib/i18n.jsx';
import Reveal from '../components/Reveal.jsx';

export default function ProjectsSection({ projects, onOpenProject }) {
  const { lang, t } = useLanguage();
  const [activeShotIdx, setActiveShotIdx] = useState(0);

  const featured = projects.find((p) => p.is_featured) || projects[0];
  const extraProjects = projects.filter((p) => featured && p.id !== featured.id);

  if (!featured) return null;

  const shots = Array.isArray(featured.screenshots) ? featured.screenshots : [];
  const currentShot = shots[activeShotIdx] || shots[0];
  const features = lang === 'id' ? featured.features_id || [] : featured.features_en || [];
  const techStack = Array.isArray(featured.tech_stack) ? featured.tech_stack : [];
  const description = lang === 'id' ? featured.description_id : featured.description_en;
  const subtitle = lang === 'id' ? featured.subtitle_id : featured.subtitle_en;

  return (
    <section id="projects" className="section bg-grid-dark">
      <div className="container">
        <Reveal>
          <div className="section-header dark">
            <span className="section-watermark" aria-hidden="true">
              {t.projects.watermark}
            </span>
            <span className="section-eyebrow yellow">{t.projects.eyebrow}</span>
            <h2 className="section-title">
              {t.projects.title}{' '}
              <span className="accent-italic" style={{ color: 'var(--color-mint)' }}>
                {t.projects.titleAccent}
              </span>
            </h2>
            <p className="section-subtitle">{t.projects.subtitle}</p>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <article className="project-showcase">
            <div className="project-browser">
              <div className="browser-bar">
                <div className="browser-dots" aria-hidden="true">
                  <span className="browser-dot" style={{ background: 'var(--color-pink)' }} />
                  <span className="browser-dot" style={{ background: 'var(--color-yellow)' }} />
                  <span className="browser-dot" style={{ background: 'var(--color-mint)' }} />
                </div>
                <div className="browser-url">
                  finora-app / {currentShot ? (lang === 'id' ? currentShot.label_id : currentShot.label_en).toLowerCase() : 'dashboard'}
                </div>
              </div>

              <div className="project-main-shot">
                {currentShot && (
                  <img
                    src={currentShot.src}
                    alt={lang === 'id' ? currentShot.alt_id : currentShot.alt_en}
                    loading="lazy"
                  />
                )}
              </div>

              {shots.length > 1 && (
                <div className="project-thumbs">
                  {shots.map((shot, idx) => (
                    <button
                      key={shot.src}
                      type="button"
                      className={`project-thumb-btn ${idx === activeShotIdx ? 'is-active' : ''}`}
                      onClick={() => setActiveShotIdx(idx)}
                      aria-label={`Preview ${lang === 'id' ? shot.label_id : shot.label_en}`}
                      aria-pressed={idx === activeShotIdx}
                    >
                      <img src={shot.src} alt="" aria-hidden="true" loading="lazy" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="project-info">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                <div className="project-title-row">
                  <h3 className="project-title">{featured.title}</h3>
                  <span className="tag tag-solid-pink">{t.projects.featuredBadge}</span>
                </div>

                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: 'var(--color-yellow)' }}>
                  {subtitle}
                </p>

                <p className="project-desc">{description}</p>

                <div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: 'rgba(255,249,239,0.65)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                    {t.projects.featuresTitle}
                  </div>
                  <div className="project-features-grid">
                    {features.map((feat) => (
                      <div key={feat} className="project-feature-item">
                        <CheckCircle2 size={15} color="var(--color-mint)" style={{ flexShrink: 0 }} />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: 'rgba(255,249,239,0.65)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                    {t.projects.techTitle}
                  </div>
                  <div className="project-tech-list">
                    {techStack.map((tech, idx) => {
                      const tones = ['tag-solid-yellow', 'tag-solid-sky', 'tag-solid-mint', 'tag-solid-pink'];
                      return (
                        <span key={tech} className={`tag ${tones[idx % tones.length]}`}>
                          {tech}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="project-actions">
                <button
                  type="button"
                  className="btn btn-yellow"
                  onClick={() => onOpenProject(featured)}
                >
                  {t.projects.viewDetails}
                  <ArrowUpRight size={18} strokeWidth={2.5} />
                </button>

                {featured.github_url && (
                  <a
                    href={featured.github_url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-dark-outline"
                  >
                    <Github size={17} />
                    {t.projects.viewGithub}
                  </a>
                )}

                {featured.live_demo_url && (
                  <a
                    href={featured.live_demo_url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-mint"
                  >
                    <ExternalLink size={17} />
                    {t.projects.liveDemo}
                  </a>
                )}
              </div>
            </div>
          </article>
        </Reveal>

        {extraProjects.length > 0 && (
          <div style={{ marginTop: '2.5rem' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--color-cream)' }}>
              {t.projects.moreProjectsTitle}
            </h3>
            <div className="extra-projects-grid">
              {extraProjects.map((proj) => (
                <article key={proj.id} className="extra-project-card">
                  <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem' }}>{proj.title}</h4>
                  <p style={{ color: 'rgba(255,249,239,0.8)', fontSize: '0.94rem' }}>
                    {lang === 'id' ? proj.description_id : proj.description_en}
                  </p>
                  <div className="project-tech-list">
                    {(proj.tech_stack || []).map((tech) => (
                      <span key={tech} className="tag tag-solid-yellow">
                        {tech}
                      </span>
                    ))}
                  </div>
                  <div className="project-actions">
                    <button
                      type="button"
                      className="btn btn-mint btn-sm"
                      onClick={() => onOpenProject(proj)}
                    >
                      {t.projects.viewDetails}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
