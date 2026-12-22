import { useEffect } from 'react';
import { X, MessageCircle, Mail } from 'lucide-react';
import { buildWhatsAppUrl, SITE_CONFIG } from '../data/content.js';
import { useLanguage } from '../lib/i18n.jsx';

export default function CvModal({ open, onClose }) {
  const { lang, t } = useLanguage();

  useEffect(() => {
    if (!open) return;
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
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cv-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel" style={{ maxWidth: '520px' }}>
        <div className="modal-header pink">
          <h3 id="cv-modal-title" className="modal-title">
            {t.cvModal.title}
          </h3>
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
          <p style={{ color: 'var(--color-ink-soft)', lineHeight: 1.7 }}>{t.cvModal.body}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            <a
              href={buildWhatsAppUrl(lang)}
              target="_blank"
              rel="noreferrer"
              className="btn btn-mint"
            >
              <MessageCircle size={18} />
              {t.cvModal.waBtn}
            </a>
            <a
              href={`mailto:${SITE_CONFIG.email}?subject=${encodeURIComponent(
                lang === 'id' ? 'Permintaan CV — Ahmad Zacky Rabani' : 'CV Request — Ahmad Zacky Rabani',
              )}`}
              className="btn btn-yellow"
            >
              <Mail size={18} />
              {t.cvModal.emailBtn}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
