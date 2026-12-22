import { handleOptions, sendJson } from './_lib/http.js';
import { getSupabaseConfigStatus } from './_lib/supabase.js';
import { isResendConfigured } from './_lib/email.js';

export default async function handler(req, res) {
  if (handleOptions(req, res, ['GET', 'OPTIONS'])) return;
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed.' });
  }

  const supabase = getSupabaseConfigStatus();
  return sendJson(res, 200, {
    ok: true,
    service: 'zacky-portfolio-api',
    supabaseConfigured: supabase.configured,
    resendConfigured: isResendConfigured(),
    timestamp: new Date().toISOString(),
  });
}
