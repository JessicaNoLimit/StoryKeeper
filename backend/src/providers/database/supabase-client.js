import { createClient } from '@supabase/supabase-js';
import { env } from '../../config/env.js';

export function getSupabaseConfig() {
  return {
    url: env.SUPABASE_URL,
    anonKey: env.SUPABASE_ANON_KEY,
    serviceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY ?? null,
  };
}

const sharedAuthOptions = {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
    detectSessionInUrl: false,
  },
};

export function createSupabaseAnonClient(accessToken) {
  const client = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
    ...sharedAuthOptions,
    global: accessToken
      ? {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      : undefined,
  });

  return client;
}

export function createSupabaseServiceRoleClient() {
  if (!env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY no está configurada');
  }

  return createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    ...sharedAuthOptions,
  });
}
