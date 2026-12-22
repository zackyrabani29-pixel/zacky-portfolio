import { useEffect, useState } from 'react';
import { X, Github, ExternalLink, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../lib/i18n.jsx';

export default function ProjectModal({ project, onClose }) {
  const { lang, t } = useLanguage();
  const [shotIndex, setShotIndex] = useState(0);

  useEffect(() => {
    setShotIndex(0);
  }, [project]);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [project, onClose]);

  if (!project) return null;

  const screenshots = Array.isArray(project.screenshots) ? project.screenshots : [];
  const activeShot = screenshots[shotIndex] || screenshots[0];
  const subtitle = lang === 'id' ? project.subtitle_id : project.subtitle_en;
  const description = lang === 'id' ? project.description_id : project.description_en;
  const problem = lang === 'id' ? project.problem_id : project.problem_en;
  const features = lang === 'id' ? project.features_id || [] : project.features_en || [];
  const techStack = Array.isArray(project.tech_stack) ? project.tech_stack : [];

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel" style={{ maxWidth: '960px' }}>
        <div className="modal-header mint">
          <div>
            <h3 id="project-modal-title" className="modal-title">
              {project.title} — {subtitle}
            </h3>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label={t.cvModal.close}
          >
            <X size={20} strokeWidth={2.5} />
          </button>
        </div>

        <div className="modal-body">
          {activeShot && (
            <div>
              <div className="modal-gallery-stage">
                <img
                  src={activeShot.src}
                  alt={lang === 'id' ? activeShot.alt_id : activeShot.alt_en}
                />
              </div>
              {screenshots.length > 1 && (
                <div className="modal-gallery-tabs" style={{ marginTop: '0.85rem' }}>
                  {screenshots.map((shot, idx) => (
                    <button
                      key={shot.src}
                      type="button"
                      className={`btn btn-sm ${idx === shotIndex ? 'btn-yellow' : 'btn-white'}`}
                      onClick={() => setShotIndex(idx)}
                      aria-pressed={idx === shotIndex}
                    >
                      {lang === 'id' ? shot.label_id : shot.label_en}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="modal-info-grid">
            <div className="modal-box">
              <h4>{t.projects.modalOverview}</h4>
              <p>{description}</p>
            </div>
            <div className="modal-box">
              <h4>{t.projects.modalProblem}</h4>
              <p>{problem || description}</p>
            </div>
          </div>

          <div className="modal-info-grid">
            <div className="modal-box">
              <h4>{t.projects.modalFeatures}</h4>
              <ul>
                {features.map((feat) => (
                  <li key={feat}>
                    <CheckCircle2 size={16} strokeWidth={2.4} style={{ flexShrink: 0 }} />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="modal-box">
              <h4>{t.projects.modalTech}</h4>
              <div className="project-tech-list" style={{ marginTop: '0.4rem' }}>
                {techStack.map((tech, idx) => {
                  const tone = ['tag-yellow', 'tag-sky', 'tag-mint', 'tag-pink'][idx % 4];
                  return (
                    <span key={tech} className={`tag ${tone}`}>
                      {tech}
                    </span>
                  );
                })}
              </div>

              <div className="project-actions" style={{ marginTop: '1.2rem' }}>
                {project.github_url && (
                  <a
                    href={project.github_url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-ink btn-sm"
                  >
                    <Github size={16} />
                    {t.projects.viewGithub}
                  </a>
                )}

                {project.live_demo_url && (
                  <a
                    href={project.live_demo_url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-mint btn-sm"
                  >
                    <ExternalLink size={16} />
                    {t.projects.liveDemo}
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
