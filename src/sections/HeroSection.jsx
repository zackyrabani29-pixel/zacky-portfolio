import { ArrowDownRight, Download, MapPin, Sparkles, Compass } from 'lucide-react';
import { SITE_CONFIG } from '../data/content.js';
import { useLanguage } from '../lib/i18n.jsx';
import Sparkle from '../components/Sparkle.jsx';

export default function HeroSection({ onOpenCv, heroIntroOverride }) {
  const { t } = useLanguage();
  const interestTones = ['tag-yellow', 'tag-sky', 'tag-pink', 'tag-mint', 'tag-yellow'];

  return (
    <section id="hero" className="hero bg-dots">
      <div className="hero-bg-shapes" aria-hidden="true">
        <Sparkle
          size={34}
          color="var(--color-yellow)"
          className="hero-shape-star hero-star-left anim-float"
          style={{ top: '12%', left: '1.8%', '--tilt': '-12deg' }}
        />
        <Sparkle
          size={26}
          color="var(--color-pink)"
          className="hero-shape-star hero-star-mid anim-float-alt"
          style={{ bottom: '18%', left: '46%', '--tilt': '10deg' }}
        />
        <Sparkle
          size={30}
          color="var(--color-sky)"
          className="hero-shape-star hero-star-right anim-float"
          style={{ top: '16%', right: '2.5%', '--tilt': '8deg' }}
        />
      </div>

      <div className="container">
        <div className="hero-grid">
          <div className="hero-copy">
            <div className="hero-status-pill">
              <span className="status-dot anim-pulse-dot" aria-hidden="true" />
              <span>{t.hero.status}</span>
            </div>

            <p className="hero-greeting">{t.hero.greeting}</p>

            <h1 className="hero-title">
              <span className="hero-title-highlight">{SITE_CONFIG.displayName}</span>
            </h1>

            <p className="hero-fullname">
              <span>{SITE_CONFIG.fullName}</span>
            </p>

            <p className="hero-tagline">
              <span>“{SITE_CONFIG.tagline}”</span>
            </p>

            <p className="hero-intro">{heroIntroOverride || t.hero.intro}</p>

            <div className="hero-interests" aria-label={t.hero.interestsLabel}>
              {t.hero.interests.map((interest, idx) => (
                <span key={interest} className={`tag ${interestTones[idx % interestTones.length]}`}>
                  {interest}
                </span>
              ))}
            </div>

            <div className="hero-ctas">
              <a href="#contact" className="btn btn-mint">
                {t.hero.ctaContact}
                <ArrowDownRight size={18} strokeWidth={2.5} />
              </a>

              {SITE_CONFIG.cvUrl ? (
                <a
                  href={SITE_CONFIG.cvUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-yellow"
                >
                  <Download size={18} strokeWidth={2.5} />
                  {t.hero.ctaCv}
                </a>
              ) : (
                <button type="button" className="btn btn-yellow" onClick={onOpenCv}>
                  <Download size={18} strokeWidth={2.5} />
                  {t.hero.ctaCv}
                </button>
              )}

              <a href="#projects" className="btn btn-white">
                <Compass size={18} strokeWidth={2.5} />
                {t.hero.ctaProjects}
              </a>
            </div>

            <p className="hero-location">
              <MapPin size={15} strokeWidth={2.4} />
              <span>{SITE_CONFIG.location}</span>
            </p>
          </div>

          <div className="hero-visual">
            <div className="portrait-stage">
              <div className="portrait-backing" aria-hidden="true" />
              <div className="portrait-backing-pink" aria-hidden="true" />

              <div className="portrait-frame">
                <img
                  src="/assets/zacky-portrait.jpg"
                  alt="Portrait photograph of Ahmad Zacky Rabani (ZACKY)"
                  loading="eager"
                />
              </div>

              <div className="portrait-sticker sticker-campus anim-float-alt">
                <img src="/assets/unpam-logo.jpg" alt="" aria-hidden="true" />
                <span>{t.hero.campusBadge}</span>
              </div>

              <div className="portrait-sticker sticker-role anim-float">
                <Sparkles size={14} strokeWidth={2.5} />
                <span>{t.hero.roleBadge}</span>
              </div>

              <div className="sticker-spark anim-spin-slow" aria-hidden="true">
                <Sparkle size={22} color="var(--color-yellow)" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="ticker-band" style={{ marginTop: 'clamp(2.5rem, 5vw, 3.8rem)' }} aria-hidden="true">
        <div className="ticker-track">
          {[...t.ticker, ...t.ticker].map((item, idx) => (
            <span className="ticker-item" key={`${item}-${idx}`}>
              <span className="ticker-star">✦</span>
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
