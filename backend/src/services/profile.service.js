import { createHttpError } from '../utils/http-error.js';
import { createSupabaseAnonClient } from '../providers/database/supabase-client.js';

const PROFILE_SELECT_COLUMNS = [
  'id',
  'display_name',
  'real_name',
  'protagonist_name',
  'protagonist_description',
  'birth_date',
  'timezone',
  'locale',
  'narrative_tone',
  'symbolic_fantasy_level',
  'skin_tone',
  'hair_style',
  'hair_color',
  'eye_color',
  'clothing_style',
  'onboarding_completed',
].join(', ');

const DEFAULT_PROFILE_VALUES = {
  narrative_tone: 'calido',
  symbolic_fantasy_level: 'sutil',
  skin_tone: 'clara',
  hair_style: 'media_melena',
  hair_color: 'castano',
  eye_color: 'marron',
  clothing_style: 'casual',
};

function cleanText(value) {
  return value.trim().replace(/\s+/g, ' ');
}

function normalizeLocale(value) {
  try {
    return Intl.getCanonicalLocales(value)[0] || value;
  } catch {
    return value;
  }
}

function deriveDefaultProfile(user) {
  const metadata = user.user_metadata ?? {};
  const fallbackName =
    metadata.display_name ||
    metadata.name ||
    metadata.full_name ||
    user.email?.split('@')[0] ||
    'Protagonista';
  const profileName = cleanText(fallbackName);

  return {
    id: user.id,
    display_name: profileName,
    real_name: profileName,
    protagonist_name: profileName,
    protagonist_description: null,
    birth_date: null,
    timezone: cleanText(metadata.timezone || 'UTC'),
    locale: normalizeLocale(cleanText(metadata.locale || 'es-ES')),
    ...DEFAULT_PROFILE_VALUES,
    onboarding_completed: false,
  };
}

async function selectOwnProfile(client, userId) {
  const { data, error } = await client
    .from('profiles')
    .select(PROFILE_SELECT_COLUMNS)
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
    .select(PROFILE_SELECT_COLUMNS)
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
  if (!profile) {
    return null;
  }

  return {
    id: profile.id,
    display_name: profile.display_name,
    real_name: profile.real_name,
    protagonist_name: profile.protagonist_name,
    protagonist_description: profile.protagonist_description,
    birth_date: profile.birth_date,
    timezone: profile.timezone,
    locale: profile.locale,
    narrative_tone: profile.narrative_tone,
    symbolic_fantasy_level: profile.symbolic_fantasy_level,
    skin_tone: profile.skin_tone,
    hair_style: profile.hair_style,
    hair_color: profile.hair_color,
    eye_color: profile.eye_color,
    clothing_style: profile.clothing_style,
    email: user.email ?? '',
    email_verified: Boolean(user.email_confirmed_at || user.confirmed_at),
    onboarding_completed: profile.onboarding_completed,
  };
}

function getSupabaseClientFactory(createClient = createSupabaseAnonClient) {
  return (accessToken) => createClient(accessToken);
}

export function createProfileService({
  createClient = createSupabaseAnonClient,
} = {}) {
  const buildClient = getSupabaseClientFactory(createClient);

  return {
    async getProfile({ user, accessToken }) {
      const client = buildClient(accessToken);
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

    async updateProfile({ user, accessToken, profileData }) {
      const client = buildClient(accessToken);
      const currentProfile = await ensureOwnProfile(client, user);

      const { data, error } = await client
        .from('profiles')
        .update({
          display_name: cleanText(profileData.display_name),
          real_name: cleanText(profileData.real_name),
          protagonist_name: cleanText(profileData.protagonist_name),
          protagonist_description: profileData.protagonist_description,
          birth_date: profileData.birth_date,
          timezone: cleanText(profileData.timezone),
          locale: normalizeLocale(profileData.locale),
          narrative_tone: profileData.narrative_tone,
          symbolic_fantasy_level: profileData.symbolic_fantasy_level,
          skin_tone: profileData.skin_tone,
          hair_style: profileData.hair_style,
          hair_color: profileData.hair_color,
          eye_color: profileData.eye_color,
          clothing_style: profileData.clothing_style,
        })
        .eq('id', user.id)
        .select(PROFILE_SELECT_COLUMNS)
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
