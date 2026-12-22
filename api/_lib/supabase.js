import { createClient } from '@supabase/supabase-js';

export function getSupabaseConfigStatus() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  return {
    configured: Boolean(url && serviceKey),
    hasUrl: Boolean(url),
    hasServiceKey: Boolean(serviceKey),
  };
}

export function createAdminSupabaseClient() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!url || !serviceKey) return null;

  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
