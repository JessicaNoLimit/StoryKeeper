import { createHttpError } from '../utils/http-error.js';
import { createSupabaseAnonClient } from '../providers/database/supabase-client.js';
import {
  buildNarrativePrompt,
  NARRATIVE_PROMPT_VERSION,
} from '../prompts/narrative.js';
import { createNarrativeProvider } from '../providers/ai/narrative-provider.js';
import { narrativeSceneSchema } from '../schemas/narrative.schema.js';

const JOURNAL_ENTRY_SELECT_COLUMNS = [
  'id',
  'user_id',
  'title',
  'content',
  'entry_date',
  'created_at',
  'updated_at',
].join(', ');

const NARRATIVE_SCENE_SELECT_COLUMNS = [
  'id',
  'user_id',
  'journal_entry_id',
  'title',
  'content',
  'generation_status',
  'provider',
  'model',
  'prompt_version',
  'generation_attempts',
  'last_error_code',
  'generation_started_at',
  'generated_at',
  'created_at',
  'updated_at',
].join(', ');

const PROFILE_SELECT_COLUMNS = [
  'id',
  'display_name',
  'protagonist_name',
  'protagonist_description',
  'narrative_tone',
  'symbolic_fantasy_level',
  'skin_tone',
  'hair_style',
  'hair_color',
  'eye_color',
  'clothing_style',
].join(', ');

function cleanText(value) {
  if (typeof value !== 'string') {
    return '';
  }

  return value.trim().replace(/\s+/g, ' ');
}

function normalizeNullableText(value) {
  const text = cleanText(value);
  return text || null;
}

function normalizeTimestamp(value) {
  if (typeof value !== 'string') {
    return value ?? null;
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value : parsed.toISOString();
}

function normalizeScene(row) {
  if (!row) {
    return null;
  }

  const scene = {
    ...row,
    title: normalizeNullableText(row.title),
    content: normalizeNullableText(row.content),
    provider: normalizeNullableText(row.provider),
    model: normalizeNullableText(row.model),
    last_error_code: normalizeNullableText(row.last_error_code),
    generation_started_at: normalizeTimestamp(row.generation_started_at),
    generated_at: normalizeTimestamp(row.generated_at),
    created_at: normalizeTimestamp(row.created_at),
    updated_at: normalizeTimestamp(row.updated_at),
  };

  return narrativeSceneSchema.parse(scene);
}

function normalizeEntry(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    user_id: row.user_id,
    title: row.title,
    content: row.content,
    entry_date: row.entry_date,
    created_at: normalizeTimestamp(row.created_at),
    updated_at: normalizeTimestamp(row.updated_at),
  };
}

function deriveFallbackProfile(user) {
  const metadata = user.user_metadata ?? {};
  const fallbackName =
    metadata.display_name ||
    metadata.name ||
    metadata.full_name ||
    user.email?.split('@')[0] ||
    'Protagonista';

  return {
    display_name: fallbackName,
    protagonist_name: fallbackName,
    protagonist_description: null,
    narrative_tone: 'calido',
    symbolic_fantasy_level: 'sutil',
    skin_tone: 'clara',
    hair_style: 'media_melena',
    hair_color: 'castano',
    eye_color: 'marron',
    clothing_style: 'casual',
  };
}

function normalizeErrorCode(error) {
  if (!error) {
    return 'INTERNAL_ERROR';
  }

  const code = cleanText(error.code || error.statusCode || error.name || '');
  return code ? code.slice(0, 80) : 'INTERNAL_ERROR';
}

async function selectEntry(client, userId, entryId) {
  const { data, error } = await client
    .from('journal_entries')
    .select(JOURNAL_ENTRY_SELECT_COLUMNS)
    .eq('id', entryId)
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    throw createHttpError(
      503,
      'SERVICE_UNAVAILABLE',
      'No se pudo leer la entrada',
    );
  }

  return normalizeEntry(data);
}

async function selectProfile(client, userId) {
  const { data, error } = await client
    .from('profiles')
    .select(PROFILE_SELECT_COLUMNS)
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    throw createHttpError(
      503,
      'SERVICE_UNAVAILABLE',
      'No se pudo leer el perfil narrativo',
    );
  }

  return data || null;
}

async function selectScene(client, userId, entryId) {
  const { data, error } = await client
    .from('narrative_scenes')
    .select(NARRATIVE_SCENE_SELECT_COLUMNS)
    .eq('journal_entry_id', entryId)
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    throw createHttpError(
      503,
      'SERVICE_UNAVAILABLE',
      'No se pudo leer la escena narrativa',
    );
  }

  return normalizeScene(data);
}

function getProviderContext(provider) {
  return {
    provider: provider.name || 'local',
    model: provider.model || null,
  };
}

async function persistSceneState(client, userId, entryId, payload) {
  const { data, error } = await client
    .from('narrative_scenes')
    .update(payload)
    .eq('journal_entry_id', entryId)
    .eq('user_id', userId)
    .select(NARRATIVE_SCENE_SELECT_COLUMNS)
    .single();

  if (error) {
    throw createHttpError(
      503,
      'SERVICE_UNAVAILABLE',
      'No se pudo guardar la escena narrativa',
    );
  }

  return normalizeScene(data);
}

async function markSceneAsProcessing(
  client,
  userId,
  entryId,
  provider,
  promptVersion,
) {
  const currentScene = await selectScene(client, userId, entryId);
  const now = new Date().toISOString();
  const providerContext = getProviderContext(provider);

  if (currentScene) {
    if (currentScene.generation_status === 'completed') {
      return {
        scene: currentScene,
        shouldGenerate: false,
      };
    }

    if (currentScene.generation_status === 'processing') {
      return {
        scene: currentScene,
        shouldGenerate: false,
      };
    }

    return {
      scene: await persistSceneState(client, userId, entryId, {
        generation_status: 'processing',
        generation_attempts: currentScene.generation_attempts + 1,
        generation_started_at: now,
        generated_at: null,
        last_error_code: null,
        provider: providerContext.provider,
        model: providerContext.model,
        prompt_version: promptVersion,
        updated_at: now,
      }),
      shouldGenerate: true,
    };
  }

  const payload = {
    user_id: userId,
    journal_entry_id: entryId,
    title: null,
    content: null,
    generation_status: 'processing',
    provider: providerContext.provider,
    model: providerContext.model,
    prompt_version: promptVersion,
    generation_attempts: 1,
    last_error_code: null,
    generation_started_at: now,
    generated_at: null,
  };

  const { data, error } = await client
    .from('narrative_scenes')
    .insert(payload)
    .select(NARRATIVE_SCENE_SELECT_COLUMNS)
    .single();

  if (error) {
    if (error.code === '23505' || error.code === '409') {
      const conflictingScene = await selectScene(client, userId, entryId);
      if (conflictingScene?.generation_status === 'completed') {
        return {
          scene: conflictingScene,
          shouldGenerate: false,
        };
      }

      return {
        scene: await persistSceneState(client, userId, entryId, {
          generation_status: 'processing',
          generation_attempts: (conflictingScene?.generation_attempts ?? 0) + 1,
          generation_started_at: now,
          generated_at: null,
          last_error_code: null,
          provider: providerContext.provider,
          model: providerContext.model,
          prompt_version: promptVersion,
          updated_at: now,
        }),
        shouldGenerate: true,
      };
    }

    throw createHttpError(
      503,
      'SERVICE_UNAVAILABLE',
      'No se pudo iniciar la escena narrativa',
    );
  }

  return {
    scene: normalizeScene(data),
    shouldGenerate: true,
  };
}

async function completeScene(
  client,
  userId,
  entryId,
  scene,
  result,
  provider,
  promptVersion,
) {
  const now = new Date().toISOString();
  return persistSceneState(client, userId, entryId, {
    title: result.title,
    content: result.content,
    generation_status: 'completed',
    provider: provider.name || scene.provider || 'local',
    model: provider.model || scene.model || null,
    prompt_version: promptVersion,
    generation_attempts: scene.generation_attempts,
    last_error_code: null,
    generation_started_at: scene.generation_started_at || now,
    generated_at: now,
    updated_at: now,
  });
}

async function failScene(
  client,
  userId,
  entryId,
  scene,
  error,
  provider,
  promptVersion,
) {
  const now = new Date().toISOString();
  return persistSceneState(client, userId, entryId, {
    title: null,
    content: null,
    generation_status: 'failed',
    provider: provider.name || scene.provider || 'local',
    model: provider.model || scene.model || null,
    prompt_version: promptVersion,
    generation_attempts: scene.generation_attempts,
    last_error_code: normalizeErrorCode(error),
    generation_started_at: scene.generation_started_at || now,
    generated_at: null,
    updated_at: now,
  });
}

function parseProviderResult(result) {
  const parsedResult = {
    title: normalizeNullableText(result?.title),
    content: normalizeNullableText(result?.content),
  };

  if (!parsedResult.title || !parsedResult.content) {
    throw createHttpError(
      502,
      'INVALID_GENERATION_RESPONSE',
      'La respuesta narrativa no tiene el formato esperado',
    );
  }

  return parsedResult;
}

export function createNarrativeService({
  createClient = createSupabaseAnonClient,
  provider = createNarrativeProvider(),
} = {}) {
  return {
    async getNarrativeByEntryId({ user, accessToken, entryId }) {
      const client = createClient(accessToken);
      const entry = await selectEntry(client, user.id, entryId);

      if (!entry) {
        throw createHttpError(
          404,
          'RESOURCE_NOT_FOUND',
          'La entrada no existe o no te pertenece',
        );
      }

      return selectScene(client, user.id, entryId);
    },

    async generateNarrativeForEntry({ user, accessToken, entryId }) {
      const client = createClient(accessToken);
      const entry = await selectEntry(client, user.id, entryId);

      if (!entry) {
        throw createHttpError(
          404,
          'RESOURCE_NOT_FOUND',
          'La entrada no existe o no te pertenece',
        );
      }

      const promptVersion = NARRATIVE_PROMPT_VERSION;
      const sceneState = await markSceneAsProcessing(
        client,
        user.id,
        entryId,
        provider,
        promptVersion,
      );

      if (!sceneState?.scene) {
        throw createHttpError(
          503,
          'SERVICE_UNAVAILABLE',
          'No se pudo preparar la escena narrativa',
        );
      }

      if (!sceneState.shouldGenerate) {
        return sceneState.scene;
      }

      let profile;
      let prompt;

      try {
        profile =
          (await selectProfile(client, user.id)) || deriveFallbackProfile(user);
        prompt = buildNarrativePrompt({ profile, entry });
      } catch (error) {
        return failScene(
          client,
          user.id,
          entryId,
          sceneState.scene,
          error,
          provider,
          promptVersion,
        );
      }

      try {
        const result = parseProviderResult(
          await provider.generateNarrative({
            user,
            entry,
            profile,
            prompt,
            context: prompt.context,
            scene: sceneState.scene,
          }),
        );

        return completeScene(
          client,
          user.id,
          entryId,
          sceneState.scene,
          result,
          provider,
          promptVersion,
        );
      } catch (error) {
        return failScene(
          client,
          user.id,
          entryId,
          sceneState.scene,
          error,
          provider,
          promptVersion,
        );
      }
    },
  };
}

export const narrativeService = createNarrativeService();
