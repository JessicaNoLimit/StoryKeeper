import {
  createSupabaseAnonClient,
  getSupabaseConfig,
} from '../database/supabase-client.js';
import { createHttpError } from '../../utils/http-error.js';

export function createSupabaseAuthAdapter() {
  const config = getSupabaseConfig();

  return {
    available: Boolean(config),
    config,
  };
}

export async function verifySupabaseAccessToken(accessToken) {
  if (!accessToken) {
    throw createHttpError(
      401,
      'AUTHENTICATION_REQUIRED',
      'Necesitas iniciar sesión para continuar',
    );
  }

  const supabase = createSupabaseAnonClient(accessToken);
  const { data, error } = await supabase.auth.getUser(accessToken);

  if (error || !data?.user) {
    throw createHttpError(
      401,
      'AUTHENTICATION_REQUIRED',
      'La sesión no es válida o ha caducado',
    );
  }

  return data.user;
}
