import { handleOptions, sendJson } from './_lib/http.js';
import { requireAdmin } from './_lib/auth.js';

export default async function handler(req, res) {
  if (handleOptions(req, res, ['GET', 'OPTIONS'])) return;
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed.' });
  }

  const auth = await requireAdmin(req, res);
  if (!auth) return;

  const { data, error } = await auth.supabase
    .from('contact_messages')
    .select('id, name, email, subject, message, status, language, email_sent, created_at, updated_at')
    .order('created_at', { ascending: false })
    .limit(200);

  if (error) {
    return sendJson(res, 500, { error: 'Failed to load messages.' });
  }

  const messages = data || [];
  const stats = {
    total: messages.length,
    unread: 0,
    read: 0,
    replied: 0,
    archived: 0,
  };
  for (const m of messages) {
    if (stats[m.status] !== undefined) stats[m.status] += 1;
  }

  return sendJson(res, 200, { ok: true, messages, stats });
}
