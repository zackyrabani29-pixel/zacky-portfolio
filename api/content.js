import { handleOptions, readJsonBody, sendJson } from './_lib/http.js';
import { createAdminSupabaseClient } from './_lib/supabase.js';
import { requireAdmin } from './_lib/auth.js';
import { validateContentPayload } from './_lib/validation.js';

export default async function handler(req, res) {
  if (handleOptions(req, res, ['GET', 'PUT', 'OPTIONS'])) return;

  if (req.method === 'GET') {
    const supabase = createAdminSupabaseClient();
    if (!supabase) {
      return sendJson(res, 503, { error: 'Supabase is not configured.', code: 'SUPABASE_NOT_CONFIGURED' });
    }

    const { data, error } = await supabase
      .from('portfolio_content')
      .select('key, section, value_en, value_id, updated_at')
      .order('key', { ascending: true });

    if (error) {
      return sendJson(res, 500, { error: 'Failed to load content.' });
    }

    const content = {};
    for (const row of data || []) {
      content[row.key] = { en: row.value_en, id: row.value_id };
    }
    return sendJson(res, 200, { ok: true, content, rows: data || [] });
  }

  if (req.method === 'PUT') {
    const auth = await requireAdmin(req, res);
    if (!auth) return;

    let body;
    try {
      body = await readJsonBody(req);
    } catch {
      return sendJson(res, 400, { error: 'Invalid JSON request payload.' });
    }

    const validation = validateContentPayload(body);
    if (!validation.valid) {
      return sendJson(res, 400, { error: validation.error });
    }

    const { data, error } = await auth.supabase
      .from('portfolio_content')
      .upsert(
        {
          ...validation.data,
          updated_by: auth.user.id,
        },
        { onConflict: 'key' },
      )
      .select('key, section, value_en, value_id, updated_at')
      .single();

    if (error) {
      return sendJson(res, 500, { error: 'Failed to save content block.' });
    }
    return sendJson(res, 200, { ok: true, row: data });
  }

  return sendJson(res, 405, { error: 'Method not allowed.' });
}
