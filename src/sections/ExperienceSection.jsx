import { Factory, Keyboard, Award } from 'lucide-react';
import { EXPERIENCE_DATA } from '../data/content.js';
import { useLanguage } from '../lib/i18n.jsx';
import Reveal from '../components/Reveal.jsx';

const ICONS = {
  factory: Factory,
  keyboard: Keyboard,
  award: Award,
};

export default function ExperienceSection() {
  const { lang, t } = useLanguage();

  return (
    <section id="experience" className="section bg-dots-soft">
      <div className="container">
        <Reveal>
          <div className="section-header center">
            <span className="section-watermark" aria-hidden="true">
              {t.experience.watermark}
            </span>
            <span className="section-eyebrow pink">{t.experience.eyebrow}</span>
            <h2 className="section-title">
              {t.experience.title}{' '}
              <span className="accent-italic">{t.experience.titleAccent}</span>
            </h2>
            <p className="section-subtitle">{t.experience.subtitle}</p>
          </div>
        </Reveal>

        <div className="experience-timeline">
          {EXPERIENCE_DATA.map((item, idx) => {
            const Icon = ICONS[item.iconKey] || Award;
            return (
              <Reveal key={item.id} delay={idx * 75}>
                <article className="card card-interactive experience-card">
                  <div className="exp-icon" style={{ background: item.accent }}>
                    <Icon size={24} strokeWidth={2.4} />
                  </div>
                  <div className="exp-content">
                    <div className="exp-top">
                      <h3 className="exp-org">{item.org}</h3>
                      <span className="tag" style={{ background: item.accent }}>
                        {lang === 'id' ? item.typeId : item.typeEn}
                      </span>
                    </div>
                    <p className="exp-role">{lang === 'id' ? item.roleId : item.roleEn}</p>
                    <p className="exp-note">{lang === 'id' ? item.noteId : item.noteEn}</p>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
