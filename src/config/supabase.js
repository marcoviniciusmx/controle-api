import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

let cliente = null;

export function getSupabase() {
  if (!env.supabaseUrl || !env.supabasePublishableKey) return null;
  if (!cliente) {
    cliente = createClient(env.supabaseUrl, env.supabasePublishableKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return cliente;
}
