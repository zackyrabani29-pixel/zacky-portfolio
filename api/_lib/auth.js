import { sendJson } from './http.js';
import { createAdminSupabaseClient } from './supabase.js';

function getAllowlistedEmails() {
  const raw = process.env.ADMIN_EMAILS || '';
  return new Set(
    raw
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean),
  );
}

/**
 * Verifies Supabase Bearer JWT and confirms admin authorization via
 * public.admin_users table (is_active = true) or ADMIN_EMAILS allowlist.
 */
export async function requireAdmin(req, res) {
  const supabase = createAdminSupabaseClient();
  if (!supabase) {
    sendJson(res, 503, {
      error: 'Supabase is not configured on the server.',
      code: 'SUPABASE_NOT_CONFIGURED',
    });
    return null;
  }

  const header = req.headers?.authorization || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    sendJson(res, 401, { error: 'Missing Authorization Bearer token.' });
    return null;
  }

  const token = match[1].trim();
  const { data: userData, error: userErr } = await supabase.auth.getUser(token);
  if (userErr || !userData?.user) {
    sendJson(res, 401, { error: 'Invalid or expired authentication token.' });
    return null;
  }

  const user = userData.user;
  const email = (user.email || '').toLowerCase();

  const { data: adminRow } = await supabase
    .from('admin_users')
    .select('user_id, email, is_active')
    .eq('user_id', user.id)
    .maybeSingle();

  const inDb = Boolean(adminRow?.is_active);
  const inAllowlist = email && getAllowlistedEmails().has(email);

  if (!inDb && !inAllowlist) {
    sendJson(res, 403, { error: 'Forbidden: account is not authorized as admin.' });
    return null;
  }

  return { user, supabase };
}
