import { useState } from 'react';
import { Code2, Database, Cpu, Layers, FileSpreadsheet } from 'lucide-react';
import { SKILLS_DATA } from '../data/content.js';
import { useLanguage } from '../lib/i18n.jsx';
import Reveal from '../components/Reveal.jsx';

const ICONS = {
  code: Code2,
  database: Database,
  cpu: Cpu,
  layers: Layers,
  file: FileSpreadsheet,
};

export default function SkillsSection() {
  const { lang, t } = useLanguage();
  const [selectedId, setSelectedId] = useState(SKILLS_DATA[0].id);

  const selected = SKILLS_DATA.find((s) => s.id === selectedId) || SKILLS_DATA[0];

  return (
    <section id="skills" className="section bg-dots-soft" style={{ backgroundColor: 'var(--color-cream-dark)' }}>
      <div className="container">
        <Reveal>
          <div className="section-header center">
            <span className="section-watermark" aria-hidden="true">
              {t.skills.watermark}
            </span>
            <span className="section-eyebrow yellow">{t.skills.eyebrow}</span>
            <h2 className="section-title">
              {t.skills.title}{' '}
              <span className="accent-italic">{t.skills.titleAccent}</span>
            </h2>
            <p className="section-subtitle">{t.skills.subtitle}</p>
          </div>
        </Reveal>

        <div className="skills-pyramid">
          {SKILLS_DATA.map((skill, idx) => {
            const Icon = ICONS[skill.iconKey] || Code2;
            const isSelected = skill.id === selectedId;
            return (
              <Reveal key={skill.id} delay={idx * 65}>
                <button
                  type="button"
                  className={`skill-card ${isSelected ? 'is-selected' : ''}`}
                  style={{ '--skill-accent': skill.accent, width: '100%' }}
                  onClick={() => setSelectedId(skill.id)}
                  aria-pressed={isSelected}
                >
                  <div className="skill-card-top">
                    <div className="skill-icon-box" style={{ background: skill.accent }}>
                      <Icon size={24} strokeWidth={2.4} />
                    </div>
                    <span className="skill-level-pill">
                      {lang === 'id' ? skill.levelId : skill.level}
                    </span>
                  </div>

                  <div className="skill-name">{skill.name}</div>

                  <div className="skill-meter" aria-hidden="true">
                    {[1, 2, 3].map((seg) => (
                      <span
                        key={seg}
                        className={`skill-meter-seg ${seg <= skill.segments ? 'is-filled' : ''}`}
                      />
                    ))}
                  </div>

                  <p className="skill-note">{lang === 'id' ? skill.noteId : skill.noteEn}</p>
                </button>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={200}>
          <div
            className="card"
            style={{
              maxWidth: '720px',
              margin: '2rem auto 0',
              padding: '1.1rem 1.4rem',
              background: 'var(--color-white)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.75rem',
            }}
            aria-live="polite"
          >
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: 'var(--color-ink-muted)', textTransform: 'uppercase' }}>
                {t.skills.selectedLabel}
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.15rem' }}>
                {selected.name} — {lang === 'id' ? selected.levelId : selected.level}
              </div>
            </div>
            <span className="tag" style={{ background: selected.accent }}>
              {selected.segments} / 3
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
