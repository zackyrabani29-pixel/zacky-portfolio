import { getClientIp, handleOptions, readJsonBody, sendJson } from './_lib/http.js';
import { validateContactPayload } from './_lib/validation.js';
import { checkRateLimit, hashIp } from './_lib/rateLimit.js';
import { createAdminSupabaseClient } from './_lib/supabase.js';
import { sendContactNotification } from './_lib/email.js';

export default async function handler(req, res) {
  if (handleOptions(req, res, ['POST', 'OPTIONS'])) return;
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed.' });
  }

  const ip = getClientIp(req);
  const ipHash = hashIp(ip);
  const limit = checkRateLimit(`contact:${ipHash}`, { max: 5, windowMs: 10 * 60 * 1000 });
  if (!limit.allowed) {
    res.setHeader('Retry-After', String(limit.retryAfterSec));
    return sendJson(res, 429, { error: 'Too many requests. Please try again later.' });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return sendJson(res, err.message === 'PAYLOAD_TOO_LARGE' ? 413 : 400, {
      error: 'Invalid JSON request payload.',
    });
  }

  const validation = validateContactPayload(body);
  if (!validation.valid) {
    return sendJson(res, 400, { error: validation.error });
  }

  // Silently accept honeypot bot submissions without saving
  if (validation.spam) {
    return sendJson(res, 200, { ok: true, emailSent: false });
  }

  const supabase = createAdminSupabaseClient();
  if (!supabase) {
    return sendJson(res, 503, {
      error: 'Contact database is not configured yet.',
      code: 'SUPABASE_NOT_CONFIGURED',
    });
  }

  const { name, email, subject, message, language } = validation.data;

  const { data: inserted, error: insertError } = await supabase
    .from('contact_messages')
    .insert({
      name,
      email,
      subject,
      message,
      language,
      status: 'unread',
      email_sent: false,
      ip_hash: ipHash,
    })
    .select('id')
    .single();

  if (insertError) {
    return sendJson(res, 500, { error: 'Unable to save message right now.' });
  }

  let emailSent = false;
  try {
    const mailResult = await sendContactNotification({ name, email, subject, message, language });
    emailSent = Boolean(mailResult?.sent);
    if (emailSent && inserted?.id) {
      await supabase
        .from('contact_messages')
        .update({ email_sent: true })
        .eq('id', inserted.id);
    }
  } catch {
    emailSent = false;
  }

  return sendJson(res, 201, {
    ok: true,
    id: inserted?.id,
    emailSent,
  });
}
