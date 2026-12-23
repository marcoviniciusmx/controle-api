import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

let cliente = null;

export function getSupabase() {
  if (!env.supabaseUrl || !env.supabaseAnonKey) return null;
  if (!cliente) {
    cliente = createClient(env.supabaseUrl, env.supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return cliente;
}
