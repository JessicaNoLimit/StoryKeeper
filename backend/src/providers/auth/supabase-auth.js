import { getSupabaseConfig } from '../database/supabase-client.js';

export function createSupabaseAuthAdapter() {
  const config = getSupabaseConfig();

  return {
    available: Boolean(config),
    config,
  };
}
