import { createHttpError } from '../utils/http-error.js';
import { createSupabaseAnonClient } from '../providers/database/supabase-client.js';

function cleanDisplayName(displayName) {
  return displayName.trim().replace(/\s+/g, ' ');
}

function deriveDefaultProfile(user) {
  const metadata = user.user_metadata ?? {};
  const fallbackName =
    metadata.display_name ||
    metadata.name ||
    metadata.full_name ||
    user.email?.split('@')[0] ||
    'Protagonista';

  return {
    id: user.id,
    display_name: cleanDisplayName(fallbackName),
    timezone: metadata.timezone || 'UTC',
    locale: metadata.locale || 'es-ES',
    onboarding_completed: false,
  };
}

async function selectOwnProfile(client, userId) {
  const { data, error } = await client
    .from('profiles')
    .select('id, display_name, timezone, locale, onboarding_completed')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    throw createHttpError(
      503,
      'SERVICE_UNAVAILABLE',
      'No se pudo leer el perfil',
    );
  }

  return data;
}

async function createOwnProfile(client, user) {
  const defaults = deriveDefaultProfile(user);
  const { data, error } = await client
    .from('profiles')
    .insert(defaults)
    .select('id, display_name, timezone, locale, onboarding_completed')
    .single();

  if (error) {
    if (error.code === '23505' || error.code === '409') {
      return selectOwnProfile(client, user.id);
    }

    throw createHttpError(
      503,
      'SERVICE_UNAVAILABLE',
      'No se pudo crear el perfil',
    );
  }

  return data;
}

async function ensureOwnProfile(client, user) {
  const existingProfile = await selectOwnProfile(client, user.id);
  if (existingProfile) {
    return existingProfile;
  }

  return createOwnProfile(client, user);
}

function toProfilePayload(profile, user) {
  return {
    id: profile.id,
    display_name: profile.display_name,
    email: user.email ?? '',
    email_verified: Boolean(user.email_confirmed_at || user.confirmed_at),
    onboarding_completed: profile.onboarding_completed,
  };
}

export function createProfileService() {
  return {
    async getProfile({ user, accessToken }) {
      const client = createSupabaseAnonClient(accessToken);
      const profile = await ensureOwnProfile(client, user);

      if (!profile) {
        throw createHttpError(
          404,
          'RESOURCE_NOT_FOUND',
          'Perfil no disponible',
        );
      }

      return toProfilePayload(profile, user);
    },

    async updateProfile({ user, accessToken, displayName }) {
      const client = createSupabaseAnonClient(accessToken);
      const currentProfile = await ensureOwnProfile(client, user);

      const { data, error } = await client
        .from('profiles')
        .update({
          display_name: cleanDisplayName(displayName),
        })
        .eq('id', user.id)
        .select('id, display_name, timezone, locale, onboarding_completed')
        .single();

      if (error) {
        throw createHttpError(
          503,
          'SERVICE_UNAVAILABLE',
          'No se pudo actualizar el perfil',
        );
      }

      return toProfilePayload(data ?? currentProfile, user);
    },
  };
}

export const profileService = createProfileService();
