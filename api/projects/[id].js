import { handleOptions, readJsonBody, sendJson } from '../_lib/http.js';
import { createAdminSupabaseClient } from '../_lib/supabase.js';
import { requireAdmin } from '../_lib/auth.js';
import { validateProjectPayload } from '../_lib/validation.js';

export default async function handler(req, res) {
  if (handleOptions(req, res, ['GET', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'])) return;

  const id = req.query?.id || new URL(req.url, 'http://localhost').pathname.split('/').pop();
  if (!id || id.length < 4) {
    return sendJson(res, 400, { error: 'Invalid project id.' });
  }

  if (req.method === 'GET') {
    const supabase = createAdminSupabaseClient();
    if (!supabase) {
      return sendJson(res, 503, { error: 'Supabase is not configured.', code: 'SUPABASE_NOT_CONFIGURED' });
    }

    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('id', id)
      .eq('is_published', true)
      .maybeSingle();

    if (error || !data) {
      return sendJson(res, 404, { error: 'Project not found.' });
    }
    return sendJson(res, 200, { ok: true, project: data });
  }

  const auth = await requireAdmin(req, res);
  if (!auth) return;

  if (req.method === 'PATCH' || req.method === 'PUT') {
    let body;
    try {
      body = await readJsonBody(req);
    } catch {
      return sendJson(res, 400, { error: 'Invalid JSON request payload.' });
    }

    const validation = validateProjectPayload(body, { partial: true });
    if (!validation.valid) {
      return sendJson(res, 400, { error: validation.error });
    }

    const { data, error } = await auth.supabase
      .from('projects')
      .update(validation.data)
      .eq('id', id)
      .select('*')
      .maybeSingle();

    if (error) {
      return sendJson(res, 500, { error: 'Failed to update project.' });
    }
    if (!data) {
      return sendJson(res, 404, { error: 'Project not found.' });
    }
    return sendJson(res, 200, { ok: true, project: data });
  }

  if (req.method === 'DELETE') {
    const { error } = await auth.supabase.from('projects').delete().eq('id', id);
    if (error) {
      return sendJson(res, 500, { error: 'Failed to delete project.' });
    }
    return sendJson(res, 200, { ok: true });
  }

  return sendJson(res, 405, { error: 'Method not allowed.' });
}
