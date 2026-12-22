import { useEffect } from 'react';
import { X, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../lib/i18n.jsx';

export default function CertLightbox({ cert, onClose }) {
  const { lang, t } = useLanguage();

  useEffect(() => {
    if (!cert) return;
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
  }, [cert, onClose]);

  if (!cert || !cert.image) return null;

  const privacyNote = lang === 'id' ? cert.privacyNoteId : cert.privacyNoteEn;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cert-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel" style={{ maxWidth: '880px' }}>
        <div className="modal-header sky">
          <div>
            <h3 id="cert-modal-title" className="modal-title">
              {lang === 'id' ? cert.titleId : cert.titleEn}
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
          <img
            src={cert.image}
            alt={lang === 'id' ? cert.imageAltId : cert.imageAltEn}
            className="lightbox-img"
          />
          {privacyNote && (
            <div className="form-alert warning" style={{ marginTop: 0 }}>
              <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{privacyNote}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
