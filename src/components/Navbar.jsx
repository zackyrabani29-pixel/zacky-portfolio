import { useEffect, useState } from 'react';
import { Menu, X, Lock } from 'lucide-react';
import { useLanguage } from '../lib/i18n.jsx';

const NAV_ITEMS = [
  { id: 'hero', key: 'home' },
  { id: 'about', key: 'about' },
  { id: 'skills', key: 'skills' },
  { id: 'achievements', key: 'achievements' },
  { id: 'education', key: 'education' },
  { id: 'projects', key: 'projects' },
  { id: 'experience', key: 'experience' },
  { id: 'contact', key: 'contact' },
];

export default function Navbar({ onNavigateAdmin }) {
  const { lang, setLang, t } = useLanguage();
  const [activeId, setActiveId] = useState('hero');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(Boolean);
    if (sections.length === 0) return;

    const onScroll = () => {
      const marker = window.scrollY + 180;
      let current = 'hero';
      for (const sec of sections) {
        if (sec.offsetTop <= marker) {
          current = sec.id;
        }
      }
      setActiveId(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleLinkClick = (id) => {
    setMenuOpen(false);
    setActiveId(id);
  };

  return (
    <header className="nav-wrapper">
      <nav className="floating-nav" aria-label="Primary navigation">
        <a href="#hero" className="nav-brand" onClick={() => handleLinkClick('hero')}>
          <span>ZACKY</span>
          <span className="nav-brand-dot" aria-hidden="true" />
        </a>

        <div className="nav-links">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`nav-link ${activeId === item.id ? 'is-active' : ''}`}
              aria-current={activeId === item.id ? 'location' : undefined}
              onClick={() => handleLinkClick(item.id)}
            >
              {t.nav[item.key]}
            </a>
          ))}
        </div>

        <div className="nav-actions">
          <div className="lang-toggle" role="group" aria-label="Language switcher">
            <button
              type="button"
              className={`lang-btn ${lang === 'id' ? 'is-active' : ''}`}
              onClick={() => setLang('id')}
              aria-pressed={lang === 'id'}
            >
              ID
            </button>
            <button
              type="button"
              className={`lang-btn ${lang === 'en' ? 'is-active' : ''}`}
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            className="nav-menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? t.nav.closeMenu : t.nav.openMenu}
          >
            {menuOpen ? <X size={20} strokeWidth={2.5} /> : <Menu size={20} strokeWidth={2.5} />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="mobile-drawer"
          style={{ pointerEvents: 'auto' }}
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`mobile-drawer-link ${activeId === item.id ? 'is-active' : ''}`}
              onClick={() => handleLinkClick(item.id)}
            >
              <span>{t.nav[item.key]}</span>
              <span aria-hidden="true">→</span>
            </a>
          ))}
          <div className="mobile-drawer-footer">
            <button
              type="button"
              className="btn btn-white btn-sm"
              onClick={() => {
                setMenuOpen(false);
                onNavigateAdmin();
              }}
            >
              <Lock size={14} />
              {t.nav.admin}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
