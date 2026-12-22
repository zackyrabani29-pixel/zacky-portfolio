import { Lock } from 'lucide-react';
import { SITE_CONFIG, buildWhatsAppUrl } from '../data/content.js';
import { useLanguage } from '../lib/i18n.jsx';

export default function Footer({ onNavigateAdmin }) {
  const { lang, t } = useLanguage();
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-inner">
          <div>
            <div className="footer-brand">
              <span>ZACKY</span>
              <span className="nav-brand-dot" style={{ borderColor: 'var(--color-cream)' }} aria-hidden="true" />
            </div>
            <p className="footer-tagline">{t.footer.tagline}</p>
          </div>

          <div className="footer-links">
            <a
              href={buildWhatsAppUrl(lang)}
              target="_blank"
              rel="noreferrer"
              className="footer-link"
            >
              WhatsApp
            </a>
            <a href={`mailto:${SITE_CONFIG.email}`} className="footer-link">
              Email
            </a>
            <a
              href={SITE_CONFIG.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="footer-link"
            >
              LinkedIn
            </a>
            <a
              href={SITE_CONFIG.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="footer-link"
            >
              GitHub
            </a>
            <button
              type="button"
              onClick={onNavigateAdmin}
              className="footer-link"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
            >
              <Lock size={13} />
              {t.nav.admin}
            </button>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {year} {t.footer.rights}</span>
          <span>{t.footer.madeWith}</span>
        </div>
      </div>
    </footer>
  );
}
