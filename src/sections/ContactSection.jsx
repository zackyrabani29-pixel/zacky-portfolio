import { useState } from 'react';
import {
  MessageCircle,
  Mail,
  Linkedin,
  Github,
  ArrowUpRight,
  Send,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { SITE_CONFIG } from '../data/content.js';
import { useLanguage } from '../lib/i18n.jsx';
import Reveal from '../components/Reveal.jsx';

const INITIAL_FORM = {
  name: '',
  email: '',
  subject: '',
  message: '',
  website: '', // honeypot spam field
};

export default function ContactSection() {
  const { lang, t } = useLanguage();
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null); // { type: 'success' | 'warning' | 'error', text }
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    const name = form.name.trim();
    const email = form.email.trim();
    const subject = form.subject.trim();
    const message = form.message.trim();

    if (name.length < 2 || name.length > 120) next.name = t.contact.validation.name;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 180) {
      next.email = t.contact.validation.email;
    }
    if (subject.length < 2 || subject.length > 160) next.subject = t.contact.validation.subject;
    if (message.length < 10 || message.length > 4000) next.message = t.contact.validation.message;
    return next;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          subject: form.subject.trim(),
          message: form.message.trim(),
          website: form.website,
          language: lang,
        }),
      });

      let data = null;
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        data = await res.json();
      }

      if (res.ok && data?.ok) {
        setForm(INITIAL_FORM);
        setStatus({
          type: 'success',
          text: data.emailSent ? t.contact.feedback.success : t.contact.feedback.successNoEmail,
        });
      } else if (res.status === 429) {
        setStatus({ type: 'warning', text: t.contact.feedback.rateLimit });
      } else if (res.status === 503 || res.status === 404 || !contentType.includes('application/json')) {
        setStatus({ type: 'warning', text: t.contact.feedback.notConfigured });
      } else {
        setStatus({ type: 'error', text: data?.error || t.contact.feedback.genericError });
      }
    } catch {
      setStatus({ type: 'warning', text: t.contact.feedback.notConfigured });
    } finally {
      setSubmitting(false);
    }
  };

  const contactCards = [
    {
      id: 'wa',
      label: t.contact.cards.whatsapp,
      cta: t.contact.cardCta.whatsapp,
      ariaLabel: t.contact.cardAria.whatsapp,
      href: `https://wa.me/${SITE_CONFIG.whatsappDigits}`,
      icon: MessageCircle,
      external: true,
    },
    {
      id: 'email',
      label: t.contact.cards.email,
      cta: t.contact.cardCta.email,
      ariaLabel: t.contact.cardAria.email,
      href: `mailto:${SITE_CONFIG.email}`,
      icon: Mail,
      external: false,
    },
    {
      id: 'linkedin',
      label: t.contact.cards.linkedin,
      cta: t.contact.cardCta.linkedin,
      ariaLabel: t.contact.cardAria.linkedin,
      href: SITE_CONFIG.linkedinUrl,
      icon: Linkedin,
      external: true,
    },
    {
      id: 'github',
      label: t.contact.cards.github,
      cta: t.contact.cardCta.github,
      ariaLabel: t.contact.cardAria.github,
      href: SITE_CONFIG.githubUrl,
      icon: Github,
      external: true,
    },
  ];

  return (
    <section id="contact" className="section bg-dots" style={{ backgroundColor: 'var(--color-cream-dark)' }}>
      <div className="container">
        <Reveal>
          <div className="section-header">
            <span className="section-watermark" aria-hidden="true">
              {t.contact.watermark}
            </span>
            <span className="section-eyebrow yellow">{t.contact.eyebrow}</span>
            <h2 className="section-title">
              {t.contact.title}{' '}
              <span className="accent-italic">{t.contact.titleAccent}</span>
            </h2>
            <p className="section-subtitle">{t.contact.subtitle}</p>
          </div>
        </Reveal>

        <div className="contact-grid">
          <Reveal delay={60}>
            <div className="contact-cards-grid">
              {contactCards.map((card) => {
                const Icon = card.icon;
                return (
                  <a
                    key={card.id}
                    href={card.href}
                    target={card.external ? '_blank' : undefined}
                    rel={card.external ? 'noreferrer' : undefined}
                    className={`contact-card ${card.id}`}
                    aria-label={card.ariaLabel}
                  >
                    <div className="contact-card-head">
                      <div className="contact-card-icon">
                        <Icon size={20} strokeWidth={2.4} aria-hidden="true" />
                      </div>
                      <ArrowUpRight size={20} strokeWidth={2.5} aria-hidden="true" />
                    </div>
                    <div className="contact-card-label">{card.label}</div>
                    <div style={{ fontSize: '0.84rem', fontWeight: 700, marginTop: 'auto', paddingTop: '0.35rem' }}>
                      {card.cta} →
                    </div>
                  </a>
                );
              })}
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="card contact-form-card">
              <h3 className="contact-form-title">{t.contact.formTitle}</h3>
              <p className="contact-form-sub">{t.contact.formSub}</p>

              <form onSubmit={handleSubmit} noValidate>
                <div className="honeypot-field" aria-hidden="true">
                  <label htmlFor="contact-website">Website</label>
                  <input
                    id="contact-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-grid form-grid-2">
                  <div className="field">
                    <label htmlFor="contact-name">{t.contact.nameLabel}</label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      placeholder={t.contact.namePlaceholder}
                      value={form.name}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.name)}
                      required
                    />
                    {errors.name && <span className="field-error">{errors.name}</span>}
                  </div>

                  <div className="field">
                    <label htmlFor="contact-email">{t.contact.emailLabel}</label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      placeholder={t.contact.emailPlaceholder}
                      value={form.email}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.email)}
                      required
                    />
                    {errors.email && <span className="field-error">{errors.email}</span>}
                  </div>
                </div>

                <div className="form-grid" style={{ marginTop: '0.95rem' }}>
                  <div className="field">
                    <label htmlFor="contact-subject">{t.contact.subjectLabel}</label>
                    <input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      placeholder={t.contact.subjectPlaceholder}
                      value={form.subject}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.subject)}
                      required
                    />
                    {errors.subject && <span className="field-error">{errors.subject}</span>}
                  </div>

                  <div className="field">
                    <label htmlFor="contact-message">{t.contact.messageLabel}</label>
                    <textarea
                      id="contact-message"
                      name="message"
                      placeholder={t.contact.messagePlaceholder}
                      value={form.message}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.message)}
                      required
                    />
                    {errors.message && <span className="field-error">{errors.message}</span>}
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-yellow"
                  disabled={submitting}
                  style={{ marginTop: '1.1rem', width: '100%' }}
                >
                  <Send size={17} strokeWidth={2.5} />
                  {submitting ? t.contact.submitting : t.contact.submit}
                </button>
              </form>

              {status && (
                <div className={`form-alert ${status.type}`} role="status" aria-live="polite">
                  {status.type === 'success' ? (
                    <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                  ) : (
                    <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                  )}
                  <span>{status.text}</span>
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
