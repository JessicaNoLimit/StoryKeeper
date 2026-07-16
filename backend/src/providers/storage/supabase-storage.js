import { getSupabaseConfig } from '../database/supabase-client.js';

export function createSupabaseStorageAdapter() {
  const config = getSupabaseConfig();

  return {
    available: Boolean(config),
    config,
  };
}
