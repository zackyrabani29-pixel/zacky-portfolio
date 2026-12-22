export const MESSAGE_STATUSES = new Set(['unread', 'read', 'replied', 'archived']);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CONTENT_KEY_RE = /^[a-z0-9_.-]+$/;

export function sanitizeText(value, maxLen = 4000) {
  if (typeof value !== 'string') return '';
  // Strip null bytes and ASCII control chars (keep newlines \n, \r & tabs \t)
  let cleaned = '';
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if ((code >= 32 && code !== 127) || code === 9 || code === 10 || code === 13) {
      cleaned += value[i];
    }
  }
  return cleaned.trim().slice(0, maxLen);
}

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isValidSafeUrl(value) {
  if (value === undefined || value === null || value === '') return true;
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateContactPayload(body) {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Invalid request body.' };
  }

  // Silent honeypot check
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return { valid: true, spam: true };
  }

  const name = sanitizeText(body.name, 120);
  const email = sanitizeText(body.email, 180).toLowerCase();
  const subject = sanitizeText(body.subject, 160);
  const message = sanitizeText(body.message, 4000);
  const language = body.language === 'id' ? 'id' : 'en';

  if (name.length < 2) {
    return { valid: false, error: 'Name must be between 2 and 120 characters.' };
  }
  if (email.length < 5 || !EMAIL_RE.test(email)) {
    return { valid: false, error: 'Please provide a valid email address.' };
  }
  if (subject.length < 2) {
    return { valid: false, error: 'Subject must be between 2 and 160 characters.' };
  }
  if (message.length < 10) {
    return { valid: false, error: 'Message must be at least 10 characters.' };
  }

  return {
    valid: true,
    spam: false,
    data: { name, email, subject, message, language },
  };
}

export function validateProjectPayload(body, { partial = false } = {}) {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Invalid request body.' };
  }

  const data = {};

  if (!partial || body.slug !== undefined) {
    const slug = sanitizeText(body.slug, 100).toLowerCase();
    if (!SLUG_RE.test(slug)) {
      return { valid: false, error: 'Slug must use lowercase letters, numbers, and hyphens only.' };
    }
    data.slug = slug;
  }

  if (!partial || body.title !== undefined) {
    const title = sanitizeText(body.title, 120);
    if (title.length < 1) {
      return { valid: false, error: 'Project title is required.' };
    }
    data.title = title;
  }

  if (!partial || body.description_en !== undefined) {
    const descEn = sanitizeText(body.description_en, 4000);
    if (descEn.length < 1) {
      return { valid: false, error: 'English description is required.' };
    }
    data.description_en = descEn;
  }

  if (!partial || body.description_id !== undefined) {
    const descId = sanitizeText(body.description_id, 4000);
    if (descId.length < 1) {
      return { valid: false, error: 'Indonesian description is required.' };
    }
    data.description_id = descId;
  }

  if (body.subtitle_en !== undefined) data.subtitle_en = sanitizeText(body.subtitle_en, 240);
  if (body.subtitle_id !== undefined) data.subtitle_id = sanitizeText(body.subtitle_id, 240);
  if (body.problem_en !== undefined) data.problem_en = sanitizeText(body.problem_en, 4000);
  if (body.problem_id !== undefined) data.problem_id = sanitizeText(body.problem_id, 4000);

  if (body.features_en !== undefined) {
    data.features_en = Array.isArray(body.features_en)
      ? body.features_en.map((v) => sanitizeText(String(v), 120)).filter(Boolean)
      : [];
  }
  if (body.features_id !== undefined) {
    data.features_id = Array.isArray(body.features_id)
      ? body.features_id.map((v) => sanitizeText(String(v), 120)).filter(Boolean)
      : [];
  }
  if (body.tech_stack !== undefined) {
    data.tech_stack = Array.isArray(body.tech_stack)
      ? body.tech_stack.map((v) => sanitizeText(String(v), 60)).filter(Boolean)
      : [];
  }
  if (body.screenshots !== undefined) {
    data.screenshots = Array.isArray(body.screenshots)
      ? body.screenshots
          .filter((s) => s && typeof s === 'object' && isValidSafeUrl(s.src))
          .map((s) => ({
            src: sanitizeText(String(s.src), 400),
            label_en: sanitizeText(String(s.label_en || ''), 80),
            label_id: sanitizeText(String(s.label_id || ''), 80),
            alt_en: sanitizeText(String(s.alt_en || ''), 240),
            alt_id: sanitizeText(String(s.alt_id || ''), 240),
          }))
      : [];
  }

  if (body.github_url !== undefined) {
    if (!isValidSafeUrl(body.github_url)) {
      return { valid: false, error: 'GitHub URL must be a valid http(s) URL.' };
    }
    data.github_url = sanitizeText(body.github_url, 400);
  }

  if (body.live_demo_url !== undefined) {
    if (!isValidSafeUrl(body.live_demo_url)) {
      return { valid: false, error: 'Live Demo URL must be a valid http(s) URL.' };
    }
    data.live_demo_url = sanitizeText(body.live_demo_url, 400);
  }

  if (body.is_featured !== undefined) data.is_featured = Boolean(body.is_featured);
  if (body.is_published !== undefined) data.is_published = Boolean(body.is_published);
  if (body.sort_order !== undefined) {
    const n = Number(body.sort_order);
    data.sort_order = Number.isFinite(n) ? Math.max(-1000, Math.min(10000, Math.trunc(n))) : 0;
  }

  return { valid: true, data };
}

export function validateContentPayload(body) {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Invalid request body.' };
  }
  const key = sanitizeText(body.key, 80).toLowerCase();
  const section = sanitizeText(body.section, 60);
  const value_en = sanitizeText(body.value_en, 6000);
  const value_id = sanitizeText(body.value_id, 6000);

  if (!CONTENT_KEY_RE.test(key)) {
    return { valid: false, error: 'Key must contain lowercase letters, numbers, dots, underscores, or hyphens.' };
  }
  if (!section) {
    return { valid: false, error: 'Section is required.' };
  }

  return { valid: true, data: { key, section, value_en, value_id } };
}

export function validateMessageStatus(status) {
  if (typeof status !== 'string') return false;
  return MESSAGE_STATUSES.has(status.trim().toLowerCase());
}
