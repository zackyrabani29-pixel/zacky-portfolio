import { handleOptions, readJsonBody, sendJson } from './_lib/http.js';
import { createAdminSupabaseClient } from './_lib/supabase.js';
import { requireAdmin } from './_lib/auth.js';
import { validateProjectPayload } from './_lib/validation.js';

export default async function handler(req, res) {
  if (handleOptions(req, res, ['GET', 'POST', 'OPTIONS'])) return;

  if (req.method === 'GET') {
    const supabase = createAdminSupabaseClient();
    if (!supabase) {
      return sendJson(res, 503, {
        error: 'Supabase is not configured.',
        code: 'SUPABASE_NOT_CONFIGURED',
      });
    }

    const url = new URL(req.url, 'http://localhost');
    const includeUnpublished = url.searchParams.get('includeUnpublished') === 'true';

    let query = supabase
      .from('projects')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (includeUnpublished) {
      const auth = await requireAdmin(req, res);
      if (!auth) return;
    } else {
      query = query.eq('is_published', true);
    }

    const { data, error } = await query;
    if (error) {
      return sendJson(res, 500, { error: 'Failed to load projects.' });
    }
    return sendJson(res, 200, { ok: true, projects: data || [] });
  }

  if (req.method === 'POST') {
    const auth = await requireAdmin(req, res);
    if (!auth) return;

    let body;
    try {
      body = await readJsonBody(req);
    } catch {
      return sendJson(res, 400, { error: 'Invalid JSON request payload.' });
    }

    const validation = validateProjectPayload(body, { partial: false });
    if (!validation.valid) {
      return sendJson(res, 400, { error: validation.error });
    }

    const { data, error } = await auth.supabase
      .from('projects')
      .insert(validation.data)
      .select('*')
      .single();

    if (error) {
      const status = error.code === '23505' ? 409 : 500;
      return sendJson(res, status, {
        error: status === 409 ? 'A project with this slug already exists.' : 'Failed to create project.',
      });
    }
    return sendJson(res, 201, { ok: true, project: data });
  }

  return sendJson(res, 405, { error: 'Method not allowed.' });
}
