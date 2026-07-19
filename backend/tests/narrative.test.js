import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { randomUUID } from 'node:crypto';

process.env.NODE_ENV = process.env.NODE_ENV || 'test';
process.env.PORT = process.env.PORT || '3001';
process.env.FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
process.env.SUPABASE_URL =
  process.env.SUPABASE_URL || 'https://example.supabase.co';
process.env.SUPABASE_ANON_KEY =
  process.env.SUPABASE_ANON_KEY || 'test-anon-key';
process.env.NARRATIVE_PROVIDER = process.env.NARRATIVE_PROVIDER || 'local';

const { createApp } = await import('../src/app.js');
const { createNarrativeController } =
  await import('../src/controllers/narrative.controller.js');
const { createJournalController } =
  await import('../src/controllers/journal.controller.js');
const { buildNarrativePrompt } = await import('../src/prompts/narrative.js');
const { createNarrativeProvider } =
  await import('../src/providers/ai/narrative-provider.js');
const { createNarrativeService } =
  await import('../src/services/narrative.service.js');

const userId = '11111111-1111-4111-8111-111111111111';
const otherUserId = '22222222-2222-4222-8222-222222222222';
const accessToken = 'token-1';

const ownedEntryId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const foreignEntryId = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';

const ownedEntry = {
  id: ownedEntryId,
  user_id: userId,
  title: 'Entrada de prueba',
  content: 'Contenido de prueba',
  entry_date: '2026-07-18',
  created_at: '2026-07-18T08:15:00Z',
  updated_at: '2026-07-18T08:15:00Z',
};

const foreignEntry = {
  id: foreignEntryId,
  user_id: otherUserId,
  title: 'Entrada ajena',
  content: 'No debería ser visible',
  entry_date: '2026-07-18',
  created_at: '2026-07-18T08:20:00Z',
  updated_at: '2026-07-18T08:20:00Z',
};

function createAuthenticatedApp(dependencies = {}) {
  return createApp({
    authenticate: async (req, _res, next) => {
      req.auth = {
        user: {
          id: userId,
          email: 'jesica@example.com',
          email_confirmed_at: '2026-07-16T00:00:00Z',
        },
        accessToken,
      };
      return next();
    },
    ...dependencies,
  });
}

function createTestStore({
  journalEntries = [structuredClone(ownedEntry)],
  narrativeScenes = [],
  profiles = [
    {
      id: userId,
      display_name: 'Jesica',
      protagonist_name: 'Jesica',
      protagonist_description: 'Escribe con calma.',
      narrative_tone: 'calido',
      symbolic_fantasy_level: 'sutil',
      skin_tone: 'clara',
      hair_style: 'media_melena',
      hair_color: 'castano',
      eye_color: 'marron',
      clothing_style: 'casual',
    },
  ],
} = {}) {
  return {
    journalEntries,
    narrativeScenes,
    profiles,
  };
}

function createTestClient(store) {
  const operations = [];

  const cloneRow = (row) => (row ? structuredClone(row) : row);

  function applyFilters(rows, filters) {
    return rows.filter((row) =>
      filters.every(([kind, column, value]) => {
        if (kind === 'eq') {
          return row?.[column] === value;
        }

        if (kind === 'gte') {
          return row?.[column] >= value;
        }

        if (kind === 'lte') {
          return row?.[column] <= value;
        }

        return true;
      }),
    );
  }

  function selectRows(table, filters) {
    const source =
      table === 'journal_entries'
        ? store.journalEntries
        : table === 'narrative_scenes'
          ? store.narrativeScenes
          : store.profiles;
    return applyFilters(source, filters).map(cloneRow);
  }

  function upsertInsertedRow(table, payload) {
    const now = '2026-07-18T12:00:00.000Z';

    if (table === 'journal_entries') {
      const row = {
        id: payload.id || randomUUID(),
        user_id: payload.user_id,
        title: payload.title ?? null,
        content: payload.content,
        entry_date: payload.entry_date,
        created_at: now,
        updated_at: now,
      };
      store.journalEntries.push(row);
      return cloneRow(row);
    }

    if (table === 'narrative_scenes') {
      if (
        store.narrativeScenes.some(
          (row) => row.journal_entry_id === payload.journal_entry_id,
        )
      ) {
        const error = new Error('duplicate key');
        error.code = '23505';
        return { error, data: null };
      }

      const row = {
        id: payload.id || randomUUID(),
        user_id: payload.user_id,
        journal_entry_id: payload.journal_entry_id,
        title: payload.title ?? null,
        content: payload.content ?? null,
        generation_status: payload.generation_status ?? 'pending',
        provider: payload.provider ?? null,
        model: payload.model ?? null,
        prompt_version: payload.prompt_version,
        generation_attempts: payload.generation_attempts ?? 0,
        last_error_code: payload.last_error_code ?? null,
        generation_started_at: payload.generation_started_at ?? null,
        generated_at: payload.generated_at ?? null,
        created_at: now,
        updated_at: now,
      };
      store.narrativeScenes.push(row);
      return cloneRow(row);
    }

    throw new Error(`Unsupported insert table: ${table}`);
  }

  function updateRows(table, filters, payload) {
    const source =
      table === 'journal_entries'
        ? store.journalEntries
        : table === 'narrative_scenes'
          ? store.narrativeScenes
          : store.profiles;
    const matched = applyFilters(source, filters);
    const now = '2026-07-18T12:00:00.000Z';

    for (const row of matched) {
      Object.assign(row, payload, { updated_at: now });
    }

    return matched[0] ? cloneRow(matched[0]) : null;
  }

  function deleteRows(table, filters) {
    const source =
      table === 'journal_entries'
        ? store.journalEntries
        : table === 'narrative_scenes'
          ? store.narrativeScenes
          : store.profiles;
    const matched = applyFilters(source, filters);

    for (const row of matched) {
      const index = source.indexOf(row);
      if (index >= 0) {
        source.splice(index, 1);
      }
    }

    return matched[0] ? cloneRow(matched[0]) : null;
  }

  const client = {
    from(table) {
      const state = {
        table,
        action: null,
        mutationAction: null,
        filters: [],
        payload: null,
        columns: null,
        options: null,
      };

      return {
        select(columns, options) {
          state.action = state.mutationAction || 'select';
          state.columns = columns;
          state.options = options;
          return this;
        },
        insert(payload) {
          state.action = 'insert';
          state.mutationAction = 'insert';
          state.payload = payload;
          return this;
        },
        update(payload) {
          state.action = 'update';
          state.mutationAction = 'update';
          state.payload = payload;
          return this;
        },
        delete() {
          state.action = 'delete';
          state.mutationAction = 'delete';
          return this;
        },
        eq(column, value) {
          state.filters.push(['eq', column, value]);
          return this;
        },
        gte(column, value) {
          state.filters.push(['gte', column, value]);
          return this;
        },
        lte(column, value) {
          state.filters.push(['lte', column, value]);
          return this;
        },
        order(column, options) {
          state.filters.push(['order', column, options]);
          return this;
        },
        range(from, to) {
          state.filters.push(['range', from, to]);
          return this;
        },
        maybeSingle() {
          operations.push(structuredClone(state));

          if (state.action === 'select') {
            const rows = selectRows(state.table, state.filters);
            return Promise.resolve({ data: rows[0] ?? null, error: null });
          }

          if (state.mutationAction === 'update') {
            const row = updateRows(state.table, state.filters, state.payload);
            return Promise.resolve({ data: row, error: null });
          }

          if (state.mutationAction === 'delete') {
            const row = deleteRows(state.table, state.filters);
            return Promise.resolve({ data: row, error: null });
          }

          return Promise.resolve({ data: null, error: null });
        },
        single() {
          operations.push(structuredClone(state));

          if (state.action === 'select') {
            const rows = selectRows(state.table, state.filters);
            return Promise.resolve({ data: rows[0] ?? null, error: null });
          }

          if (state.mutationAction === 'insert') {
            const inserted = upsertInsertedRow(state.table, state.payload);
            if (inserted?.error) {
              return Promise.resolve({ data: null, error: inserted.error });
            }
            return Promise.resolve({ data: inserted, error: null });
          }

          if (state.mutationAction === 'update') {
            const row = updateRows(state.table, state.filters, state.payload);
            return Promise.resolve({ data: row, error: null });
          }

          if (state.mutationAction === 'delete') {
            const row = deleteRows(state.table, state.filters);
            return Promise.resolve({ data: row, error: null });
          }

          return Promise.resolve({ data: null, error: null });
        },
      };
    },
  };

  return { client, operations };
}

function createNarrativeProviderMock(results, calls) {
  return {
    name: 'mock-narrative',
    model: 'mock-model',
    async generateNarrative(input) {
      calls.push(input);
      const next = results.shift();

      if (next instanceof Error) {
        throw next;
      }

      return next;
    },
  };
}

async function withServer(app, handler) {
  const server = http.createServer(app);

  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();

  try {
    return await handler(port);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('createNarrativeProvider selects Groq when requested', async () => {
  const capturedRequests = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    capturedRequests.push({ url, options });
    return {
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: JSON.stringify({
                title: 'Escena groq',
                content: 'Texto generado por Groq.',
              }),
            },
          },
        ],
      }),
    };
  };

  try {
    const provider = createNarrativeProvider({
      NARRATIVE_PROVIDER: 'groq',
      GROQ_API_KEY: 'groq-test-key',
      GROQ_MODEL: 'llama-3.3-70b-versatile',
    });

    const prompt = buildNarrativePrompt({
      profile: {
        protagonist_name: 'Jesica',
        protagonist_description: 'Escribe con calma.',
        narrative_tone: 'calido',
        symbolic_fantasy_level: 'sutil',
        skin_tone: 'clara',
        hair_style: 'media_melena',
        hair_color: 'castano',
        eye_color: 'marron',
        clothing_style: 'casual',
      },
      entry: {
        id: ownedEntryId,
        title: 'Entrada de prueba',
        content: 'Contenido de prueba',
        entry_date: '2026-07-18',
      },
    });

    const result = await provider.generateNarrative({ prompt });

    assert.equal(provider.name, 'groq');
    assert.equal(provider.model, 'llama-3.3-70b-versatile');
    assert.equal(result.title, 'Escena groq');
    assert.equal(result.content, 'Texto generado por Groq.');
    assert.equal(capturedRequests.length, 1);
    assert.equal(
      capturedRequests[0].url,
      'https://api.groq.com/openai/v1/chat/completions',
    );

    const body = JSON.parse(capturedRequests[0].options.body);
    assert.equal(body.model, 'llama-3.3-70b-versatile');
    assert.equal(body.temperature, 0.8);
    assert.equal(body.max_tokens, 1200);
    assert.equal(body.messages[0].role, 'system');
    assert.equal(body.messages[1].role, 'user');

    const userPayload = JSON.parse(body.messages[1].content);
    assert.equal(userPayload.context.protagonist.protagonist_name, 'Jesica');
    assert.equal(
      userPayload.context.protagonist.protagonist_description,
      'Escribe con calma.',
    );
    assert.equal(userPayload.context.protagonist.narrative_tone, 'calido');
    assert.equal(
      userPayload.context.protagonist.symbolic_fantasy_level,
      'sutil',
    );
    assert.equal(userPayload.context.protagonist.skin_tone, 'clara');
    assert.equal(userPayload.context.protagonist.hair_style, 'media_melena');
    assert.equal(userPayload.context.protagonist.hair_color, 'castano');
    assert.equal(userPayload.context.protagonist.eye_color, 'marron');
    assert.equal(userPayload.context.protagonist.clothing_style, 'casual');
    assert.equal(userPayload.context.entry.title, 'Entrada de prueba');
    assert.equal(userPayload.context.entry.content, 'Contenido de prueba');
    assert.equal(userPayload.context.entry.entry_date, '2026-07-18');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('createNarrativeProvider selects LocalNarrativeProvider explicitly', () => {
  const provider = createNarrativeProvider({
    NARRATIVE_PROVIDER: 'local',
    NARRATIVE_MODEL: 'local-narrative-v1',
  });

  assert.equal(provider.name, 'local');
  assert.equal(provider.model, 'local-narrative-v1');
});

test('createNarrativeProvider rejects unknown providers', () => {
  assert.throws(
    () =>
      createNarrativeProvider({
        NARRATIVE_PROVIDER: 'desconocido',
      }),
    (error) =>
      error.statusCode === 500 && error.code === 'INVALID_NARRATIVE_PROVIDER',
  );
});

test('Groq provider without api key fails with a configuration error', async () => {
  const provider = createNarrativeProvider({
    NARRATIVE_PROVIDER: 'groq',
    GROQ_MODEL: 'llama-3.3-70b-versatile',
  });

  await assert.rejects(
    () =>
      provider.generateNarrative({
        prompt: {
          messages: [],
        },
      }),
    (error) =>
      error.statusCode === 503 && error.code === 'AI_PROVIDER_UNAVAILABLE',
  );
});

test('GET /api/v1/entries/:entry_id/narrative requires authentication', async () => {
  const app = createApp();

  await withServer(app, async (port) => {
    const response = await fetch(
      `http://127.0.0.1:${port}/api/v1/entries/${ownedEntryId}/narrative`,
    );
    const payload = await response.json();

    assert.equal(response.status, 401);
    assert.equal(payload.success, false);
    assert.equal(payload.error.code, 'AUTHENTICATION_REQUIRED');
  });
});

test('POST /api/v1/entries/:entry_id/narrative/generate requires authentication', async () => {
  const app = createApp();

  await withServer(app, async (port) => {
    const response = await fetch(
      `http://127.0.0.1:${port}/api/v1/entries/${ownedEntryId}/narrative/generate`,
      {
        method: 'POST',
      },
    );
    const payload = await response.json();

    assert.equal(response.status, 401);
    assert.equal(payload.success, false);
    assert.equal(payload.error.code, 'AUTHENTICATION_REQUIRED');
  });
});

test('POST /api/v1/entries creates the original entry and starts narrative generation', async () => {
  const calls = [];
  const narrativeService = {
    async generateNarrativeForEntry({ user, accessToken: token, entryId }) {
      calls.push({ user, token, entryId });
      assert.equal(user.id, userId);
      assert.equal(token, accessToken);
      assert.equal(entryId, ownedEntryId);
      return {
        ...structuredClone(ownedEntry),
        title: 'Entrada de prueba',
        content: 'Contenido de prueba',
        generation_status: 'completed',
        provider: 'mock-narrative',
        model: 'mock-model',
        prompt_version: 'narrative-v1',
        generation_attempts: 1,
        last_error_code: null,
        generation_started_at: '2026-07-18T12:00:00.000Z',
        generated_at: '2026-07-18T12:00:01.000Z',
      };
    },
  };

  const controller = createJournalController({
    service: {
      async createEntry({ user, entryData }) {
        assert.equal(user.id, userId);
        assert.deepEqual(entryData, {
          title: 'Entrada de prueba',
          content: 'Contenido de prueba',
          entry_date: '2026-07-18',
        });
        return structuredClone(ownedEntry);
      },
      async listEntries() {
        throw new Error('No debería llamarse');
      },
      async getEntry() {
        throw new Error('No debería llamarse');
      },
      async updateEntry() {
        throw new Error('No debería llamarse');
      },
      async deleteEntry() {
        throw new Error('No debería llamarse');
      },
      async getDailyStory() {
        throw new Error('No debería llamarse');
      },
      async listActivityDays() {
        throw new Error('No debería llamarse');
      },
    },
    narrativeService,
  });

  const app = createAuthenticatedApp({ journalController: controller });

  await withServer(app, async (port) => {
    const response = await fetch(`http://127.0.0.1:${port}/api/v1/entries`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        title: 'Entrada de prueba',
        content: 'Contenido de prueba',
        entry_date: '2026-07-18',
      }),
    });
    const payload = await response.json();

    assert.equal(response.status, 201);
    assert.deepEqual(payload, {
      success: true,
      data: {
        ...ownedEntry,
        narrative_status: 'completed',
        narrative_error_code: null,
      },
    });
    assert.equal(calls.length, 1);
  });
});

test('Authenticated users can generate and read their own narrative scene', async () => {
  const store = createTestStore();
  const providerCalls = [];
  const provider = createNarrativeProviderMock(
    [
      {
        title: 'Escena de prueba',
        content: 'La escena narrativa mantiene los hechos intactos.',
      },
    ],
    providerCalls,
  );
  const { client } = createTestClient(store);
  const service = createNarrativeService({
    createClient: () => client,
    provider,
  });
  const controller = createNarrativeController({ service });
  const app = createAuthenticatedApp({ narrativeController: controller });

  await withServer(app, async (port) => {
    const response = await fetch(
      `http://127.0.0.1:${port}/api/v1/entries/${ownedEntryId}/narrative/generate`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );
    const payload = await response.json();

    assert.equal(response.status, 200);
    assert.equal(payload.success, true);
    assert.equal(payload.data.journal_entry_id, ownedEntryId);
    assert.equal(payload.data.user_id, userId);
    assert.equal(payload.data.generation_status, 'completed');
    assert.equal(payload.data.title, 'Escena de prueba');
    assert.equal(
      payload.data.content,
      'La escena narrativa mantiene los hechos intactos.',
    );

    const getResponse = await fetch(
      `http://127.0.0.1:${port}/api/v1/entries/${ownedEntryId}/narrative`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );
    const getPayload = await getResponse.json();

    assert.equal(getResponse.status, 200);
    assert.equal(getPayload.success, true);
    assert.equal(getPayload.data.journal_entry_id, ownedEntryId);
    assert.equal(getPayload.data.generation_status, 'completed');
    assert.equal(store.journalEntries[0].title, 'Entrada de prueba');
    assert.equal(store.journalEntries[0].content, 'Contenido de prueba');
    assert.equal(providerCalls.length, 1);

    const call = providerCalls[0];
    assert.equal(call.prompt.messages[0].role, 'system');
    assert.equal(call.prompt.messages[1].role, 'user');

    const promptPayload = JSON.parse(call.prompt.messages[1].content);
    assert.equal(promptPayload.context.protagonist.protagonist_name, 'Jesica');
    assert.equal(
      promptPayload.context.protagonist.protagonist_description,
      'Escribe con calma.',
    );
    assert.equal(promptPayload.context.protagonist.narrative_tone, 'calido');
    assert.equal(
      promptPayload.context.protagonist.symbolic_fantasy_level,
      'sutil',
    );
    assert.equal(promptPayload.context.protagonist.skin_tone, 'clara');
    assert.equal(promptPayload.context.protagonist.hair_style, 'media_melena');
    assert.equal(promptPayload.context.protagonist.hair_color, 'castano');
    assert.equal(promptPayload.context.protagonist.eye_color, 'marron');
    assert.equal(promptPayload.context.protagonist.clothing_style, 'casual');
    assert.equal(promptPayload.context.entry.title, 'Entrada de prueba');
    assert.equal(promptPayload.context.entry.content, 'Contenido de prueba');
    assert.equal(promptPayload.context.entry.entry_date, '2026-07-18');
  });
});

test('A user cannot generate a narrative scene for another user entry', async () => {
  const store = createTestStore({
    journalEntries: [structuredClone(foreignEntry)],
  });
  const providerCalls = [];
  const provider = createNarrativeProviderMock(
    [
      {
        title: 'No debería usarse',
        content: 'No debería usarse',
      },
    ],
    providerCalls,
  );
  const { client } = createTestClient(store);
  const service = createNarrativeService({
    createClient: () => client,
    provider,
  });
  const controller = createNarrativeController({ service });
  const app = createAuthenticatedApp({ narrativeController: controller });

  await withServer(app, async (port) => {
    const response = await fetch(
      `http://127.0.0.1:${port}/api/v1/entries/${foreignEntryId}/narrative/generate`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );
    const payload = await response.json();

    assert.equal(response.status, 404);
    assert.equal(payload.error.code, 'RESOURCE_NOT_FOUND');
    assert.equal(providerCalls.length, 0);
    assert.equal(store.narrativeScenes.length, 0);
  });
});

test('A failed generation keeps the original entry and marks the scene as failed', async () => {
  const store = createTestStore();
  const providerCalls = [];
  const provider = createNarrativeProviderMock(
    [new Error('provider down')],
    providerCalls,
  );
  const { client } = createTestClient(store);
  const service = createNarrativeService({
    createClient: () => client,
    provider,
  });

  const scene = await service.generateNarrativeForEntry({
    user: {
      id: userId,
      email: 'jesica@example.com',
      email_confirmed_at: '2026-07-16T00:00:00Z',
    },
    accessToken,
    entryId: ownedEntryId,
  });

  assert.equal(scene.generation_status, 'failed');
  assert.equal(scene.user_id, userId);
  assert.equal(scene.journal_entry_id, ownedEntryId);
  assert.equal(scene.last_error_code, 'Error');
  assert.equal(store.journalEntries[0].title, 'Entrada de prueba');
  assert.equal(store.journalEntries[0].content, 'Contenido de prueba');
  assert.equal(store.narrativeScenes.length, 1);
  assert.equal(store.narrativeScenes[0].generation_status, 'failed');
  assert.equal(providerCalls.length, 1);
});

test('A failed narrative generation can be retried', async () => {
  const store = createTestStore();
  const providerCalls = [];
  const provider = createNarrativeProviderMock(
    [
      new Error('temporary failure'),
      {
        title: 'Escena final',
        content: 'La escena se generó en el segundo intento.',
      },
    ],
    providerCalls,
  );
  const { client } = createTestClient(store);
  const service = createNarrativeService({
    createClient: () => client,
    provider,
  });

  const failedScene = await service.generateNarrativeForEntry({
    user: {
      id: userId,
      email: 'jesica@example.com',
      email_confirmed_at: '2026-07-16T00:00:00Z',
    },
    accessToken,
    entryId: ownedEntryId,
  });

  const completedScene = await service.generateNarrativeForEntry({
    user: {
      id: userId,
      email: 'jesica@example.com',
      email_confirmed_at: '2026-07-16T00:00:00Z',
    },
    accessToken,
    entryId: ownedEntryId,
  });

  assert.equal(failedScene.generation_status, 'failed');
  assert.equal(completedScene.generation_status, 'completed');
  assert.equal(completedScene.journal_entry_id, ownedEntryId);
  assert.equal(store.narrativeScenes.length, 1);
  assert.equal(store.narrativeScenes[0].generation_status, 'completed');
  assert.equal(store.narrativeScenes[0].generation_attempts, 2);
  assert.equal(providerCalls.length, 2);
});

test('A completed narrative scene is not regenerated automatically', async () => {
  const store = createTestStore({
    narrativeScenes: [
      {
        id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
        user_id: userId,
        journal_entry_id: ownedEntryId,
        title: 'Historia lista',
        content: 'La historia ya estaba completada.',
        generation_status: 'completed',
        provider: 'mock-narrative',
        model: 'mock-model',
        prompt_version: 'narrative-v1',
        generation_attempts: 1,
        last_error_code: null,
        generation_started_at: '2026-07-18T12:00:00.000Z',
        generated_at: '2026-07-18T12:00:01.000Z',
        created_at: '2026-07-18T12:00:00.000Z',
        updated_at: '2026-07-18T12:00:01.000Z',
      },
    ],
  });
  const providerCalls = [];
  const provider = createNarrativeProviderMock(
    [
      {
        title: 'No debería ejecutarse',
        content: 'No debería ejecutarse',
      },
    ],
    providerCalls,
  );
  const { client } = createTestClient(store);
  const service = createNarrativeService({
    createClient: () => client,
    provider,
  });

  const scene = await service.generateNarrativeForEntry({
    user: {
      id: userId,
      email: 'jesica@example.com',
      email_confirmed_at: '2026-07-16T00:00:00Z',
    },
    accessToken,
    entryId: ownedEntryId,
  });

  assert.equal(scene.generation_status, 'completed');
  assert.equal(scene.title, 'Historia lista');
  assert.equal(scene.content, 'La historia ya estaba completada.');
  assert.equal(providerCalls.length, 0);
  assert.equal(store.narrativeScenes.length, 1);
});
