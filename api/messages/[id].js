import { handleOptions, readJsonBody, sendJson } from '../_lib/http.js';
import { requireAdmin } from '../_lib/auth.js';
import { validateMessageStatus } from '../_lib/validation.js';

export default async function handler(req, res) {
  if (handleOptions(req, res, ['PATCH', 'DELETE', 'OPTIONS'])) return;

  const id = req.query?.id || new URL(req.url, 'http://localhost').pathname.split('/').pop();
  if (!id || id.length < 4) {
    return sendJson(res, 400, { error: 'Invalid message id.' });
  }

  const auth = await requireAdmin(req, res);
  if (!auth) return;

  if (req.method === 'PATCH') {
    let body;
    try {
      body = await readJsonBody(req);
    } catch {
      return sendJson(res, 400, { error: 'Invalid JSON request payload.' });
    }

    const status = typeof body?.status === 'string' ? body.status.trim().toLowerCase() : '';
    if (!validateMessageStatus(status)) {
      return sendJson(res, 400, { error: 'Invalid status value.' });
    }

    const { data, error } = await auth.supabase
      .from('contact_messages')
      .update({ status })
      .eq('id', id)
      .select('id, status, updated_at')
      .maybeSingle();

    if (error) {
      return sendJson(res, 500, { error: 'Failed to update message status.' });
    }
    if (!data) {
      return sendJson(res, 404, { error: 'Message not found.' });
    }
    return sendJson(res, 200, { ok: true, message: data });
  }

  if (req.method === 'DELETE') {
    const { error } = await auth.supabase.from('contact_messages').delete().eq('id', id);
    if (error) {
      return sendJson(res, 500, { error: 'Failed to delete message.' });
    }
    return sendJson(res, 200, { ok: true });
  }

  return sendJson(res, 405, { error: 'Method not allowed.' });
}
