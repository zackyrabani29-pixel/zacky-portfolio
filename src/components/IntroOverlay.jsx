import { useEffect, useState } from 'react';
import { useLanguage } from '../lib/i18n.jsx';

export default function IntroOverlay({ onDone }) {
  const { t } = useLanguage();
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      onDone();
      return;
    }

    const leaveTimer = window.setTimeout(() => setLeaving(true), 1100);
    const doneTimer = window.setTimeout(() => onDone(), 1700);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setLeaving(true);
        window.setTimeout(() => onDone(), 250);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(doneTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onDone]);

  const handleSkip = () => {
    setLeaving(true);
    window.setTimeout(() => onDone(), 220);
  };

  return (
    <div
      className={`intro-overlay ${leaving ? 'is-leaving' : ''}`}
      role="status"
      aria-label="ZACKY portfolio loading"
    >
      <div className="intro-blob intro-blob-1" aria-hidden="true" />
      <div className="intro-blob intro-blob-2" aria-hidden="true" />
      <div className="intro-blob intro-blob-3" aria-hidden="true" />

      <div className="intro-content">
        <span className="intro-chip">{t.intro.badge}</span>
        <div className="intro-wordmark">
          ZACKY<span>.</span>
        </div>
        <p className="intro-sub">{t.intro.sub}</p>
        <div className="intro-bar" aria-hidden="true">
          <div className="intro-bar-fill" />
        </div>
      </div>

      <button type="button" className="intro-skip" onClick={handleSkip}>
        {t.intro.skip} →
      </button>
    </div>
  );
}
