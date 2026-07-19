import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';

process.env.NODE_ENV = process.env.NODE_ENV || 'test';
process.env.PORT = process.env.PORT || '3001';
process.env.FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
process.env.SUPABASE_URL =
  process.env.SUPABASE_URL || 'https://example.supabase.co';
process.env.SUPABASE_ANON_KEY =
  process.env.SUPABASE_ANON_KEY || 'test-anon-key';
process.env.NARRATIVE_PROVIDER = process.env.NARRATIVE_PROVIDER || 'local';

const { createApp } = await import('../src/app.js');
const { createJournalController } =
  await import('../src/controllers/journal.controller.js');
const { createJournalService } =
  await import('../src/services/journal.service.js');

const userId = '11111111-1111-4111-8111-111111111111';
const accessToken = 'token-1';

const baseEntry = {
  id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  user_id: userId,
  title: 'Un comienzo tranquilo',
  content: 'Hoy volví a escribir con calma.',
  entry_date: '2026-07-18',
  created_at: '2026-07-18T08:15:00Z',
  updated_at: '2026-07-18T08:15:00Z',
};

function createAuthenticatedApp(controller) {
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
    journalController: controller,
  });
}

function createRecordingClient(handler) {
  const operations = [];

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
          state.action = 'select';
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
          return Promise.resolve(handler({ ...state, method: 'maybeSingle' }));
        },
        single() {
          operations.push(structuredClone(state));
          return Promise.resolve(handler({ ...state, method: 'single' }));
        },
      };
    },
  };

  return { client, operations };
}

test('GET /api/v1/entries requires authentication', async () => {
  const app = createApp();
  const server = http.createServer(app);

  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/v1/entries`);
    const payload = await response.json();

    assert.equal(response.status, 401);
    assert.equal(payload.success, false);
    assert.equal(payload.error.code, 'AUTHENTICATION_REQUIRED');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('POST /api/v1/entries creates an entry for the authenticated user', async () => {
  const controller = createJournalController({
    service: {
      async createEntry({ user, entryData }) {
        assert.equal(user.id, userId);
        assert.deepEqual(entryData, {
          title: 'Entrada de prueba',
          content: 'Contenido de prueba',
          entry_date: '2026-07-18',
        });
        return baseEntry;
      },
      async listEntries() {
        throw new Error('No deber\u00eda llamarse');
      },
      async getEntry() {
        throw new Error('No deber\u00eda llamarse');
      },
      async updateEntry() {
        throw new Error('No deber\u00eda llamarse');
      },
      async deleteEntry() {
        throw new Error('No deber\u00eda llamarse');
      },
      async getDailyStory() {
        throw new Error('No deber\u00eda llamarse');
      },
      async listActivityDays() {
        throw new Error('No deber\u00eda llamarse');
      },
    },
  });

  const app = createAuthenticatedApp(controller);
  const server = http.createServer(app);

  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();

  try {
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
      data: baseEntry,
    });
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('GET /api/v1/entries lists entries with date filters', async () => {
  const controller = createJournalController({
    service: {
      async createEntry() {
        throw new Error('No deber\u00eda llamarse');
      },
      async listEntries({ user, filters }) {
        assert.equal(user.id, userId);
        assert.equal(filters.date, '2026-07-18');
        assert.equal(filters.page, 2);
        assert.equal(filters.limit, 5);
        assert.ok(!Object.hasOwn(filters, 'start_date'));
        assert.ok(!Object.hasOwn(filters, 'end_date'));

        return {
          entries: [baseEntry],
          pagination: {
            page: 2,
            limit: 5,
            total: 1,
            total_pages: 1,
          },
        };
      },
      async getEntry() {
        throw new Error('No deber\u00eda llamarse');
      },
      async updateEntry() {
        throw new Error('No deber\u00eda llamarse');
      },
      async deleteEntry() {
        throw new Error('No deber\u00eda llamarse');
      },
      async getDailyStory() {
        throw new Error('No deber\u00eda llamarse');
      },
      async listActivityDays() {
        throw new Error('No deber\u00eda llamarse');
      },
    },
  });

  const app = createAuthenticatedApp(controller);
  const server = http.createServer(app);

  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();

  try {
    const response = await fetch(
      `http://127.0.0.1:${port}/api/v1/entries?date=2026-07-18&page=2&limit=5`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );
    const payload = await response.json();

    assert.equal(response.status, 200);
    assert.deepEqual(payload, {
      success: true,
      data: [baseEntry],
      pagination: {
        page: 2,
        limit: 5,
        total: 1,
        total_pages: 1,
      },
    });
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('GET /api/v1/daily-stories/:date returns the history of the day', async () => {
  const controller = createJournalController({
    service: {
      async createEntry() {
        throw new Error('No deber\u00eda llamarse');
      },
      async listEntries() {
        throw new Error('No deber\u00eda llamarse');
      },
      async getEntry() {
        throw new Error('No deber\u00eda llamarse');
      },
      async updateEntry() {
        throw new Error('No deber\u00eda llamarse');
      },
      async deleteEntry() {
        throw new Error('No deber\u00eda llamarse');
      },
      async getDailyStory({ user, date }) {
        assert.equal(user.id, userId);
        assert.equal(date, '2026-07-18');
        return {
          date,
          entries_count: 1,
          entries: [baseEntry],
        };
      },
      async listActivityDays() {
        throw new Error('No deber\u00eda llamarse');
      },
    },
  });

  const app = createAuthenticatedApp(controller);
  const server = http.createServer(app);

  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();

  try {
    const response = await fetch(
      `http://127.0.0.1:${port}/api/v1/daily-stories/2026-07-18`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );
    const payload = await response.json();

    assert.equal(response.status, 200);
    assert.deepEqual(payload, {
      success: true,
      data: {
        date: '2026-07-18',
        entries_count: 1,
        entries: [baseEntry],
      },
    });
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('POST /api/v1/entries rejects invalid values', async () => {
  let createCalled = false;
  const controller = createJournalController({
    service: {
      async createEntry() {
        createCalled = true;
        return baseEntry;
      },
      async listEntries() {
        throw new Error('No deber\u00eda llamarse');
      },
      async getEntry() {
        throw new Error('No deber\u00eda llamarse');
      },
      async updateEntry() {
        throw new Error('No deber\u00eda llamarse');
      },
      async deleteEntry() {
        throw new Error('No deber\u00eda llamarse');
      },
      async getDailyStory() {
        throw new Error('No deber\u00eda llamarse');
      },
      async listActivityDays() {
        throw new Error('No deber\u00eda llamarse');
      },
    },
  });

  const app = createAuthenticatedApp(controller);
  const server = http.createServer(app);

  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/v1/entries`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        title: 'Entrada manipulada',
        content: '',
        entry_date: '2026-07-18',
        user_id: '22222222-2222-4222-8222-222222222222',
      }),
    });
    const payload = await response.json();

    assert.equal(response.status, 422);
    assert.equal(payload.error.code, 'VALIDATION_ERROR');
    assert.equal(createCalled, false);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('journal service scopes queries to the authenticated user', async () => {
  const { client, operations } = createRecordingClient((state) => {
    if (state.mutationAction === 'insert') {
      return {
        data: {
          ...baseEntry,
          title: null,
          content: 'Hoy volví a escribir con calma.',
        },
        error: null,
      };
    }

    if (state.mutationAction === 'update') {
      return {
        data: {
          ...baseEntry,
          title: 'Entrada editada',
        },
        error: null,
      };
    }

    if (state.mutationAction === 'delete') {
      return { data: { id: baseEntry.id }, error: null };
    }

    if (state.options?.count === 'exact') {
      return {
        data: [baseEntry],
        count: 1,
        error: null,
      };
    }

    if (state.columns === 'entry_date') {
      return {
        data: [
          { entry_date: '2026-07-18' },
          { entry_date: '2026-07-18' },
          { entry_date: '2026-07-17' },
        ],
        error: null,
      };
    }

    if (
      state.filters.some(([kind, column]) => kind === 'eq' && column === 'id')
    ) {
      return { data: baseEntry, error: null };
    }

    if (
      state.filters.some(
        ([kind, column]) => kind === 'eq' && column === 'entry_date',
      )
    ) {
      return { data: [baseEntry], error: null };
    }

    return { data: [baseEntry], error: null };
  });

  const service = createJournalService({
    createClient: () => client,
  });

  const created = await service.createEntry({
    user: {
      id: userId,
      email: 'jesica@example.com',
      email_confirmed_at: '2026-07-16T00:00:00Z',
    },
    accessToken,
    entryData: {
      title: '   ',
      content: '  Hoy volví a escribir con calma.  ',
      entry_date: '2026-07-18',
    },
  });

  const _listed = await service.listEntries({
    user: {
      id: userId,
      email: 'jesica@example.com',
      email_confirmed_at: '2026-07-16T00:00:00Z',
    },
    accessToken,
    filters: {
      date: '2026-07-18',
      start_date: undefined,
      end_date: undefined,
      page: 1,
      limit: 20,
    },
  });

  const _dailyStory = await service.getDailyStory({
    user: {
      id: userId,
      email: 'jesica@example.com',
      email_confirmed_at: '2026-07-16T00:00:00Z',
    },
    accessToken,
    date: '2026-07-18',
  });

  const _activityDays = await service.listActivityDays({
    user: {
      id: userId,
      email: 'jesica@example.com',
      email_confirmed_at: '2026-07-16T00:00:00Z',
    },
    accessToken,
    filters: {
      year: 2026,
      month: 7,
    },
  });

  await service.getEntry({
    user: {
      id: userId,
      email: 'jesica@example.com',
      email_confirmed_at: '2026-07-16T00:00:00Z',
    },
    accessToken,
    entryId: baseEntry.id,
  });

  await service.updateEntry({
    user: {
      id: userId,
      email: 'jesica@example.com',
      email_confirmed_at: '2026-07-16T00:00:00Z',
    },
    accessToken,
    entryId: baseEntry.id,
    entryData: {
      title: 'Entrada editada',
    },
  });

  await service.deleteEntry({
    user: {
      id: userId,
      email: 'jesica@example.com',
      email_confirmed_at: '2026-07-16T00:00:00Z',
    },
    accessToken,
    entryId: baseEntry.id,
  });

  assert.equal(created.user_id, userId);
  assert.equal(created.title, null);
  assert.equal(created.content, 'Hoy volví a escribir con calma.');
  const insertOperation = operations.find(
    (operation) => operation.mutationAction === 'insert',
  );
  assert.ok(insertOperation);
  assert.equal(insertOperation.payload.user_id, userId);
  assert.ok(
    operations
      .filter(
        (operation) =>
          operation.table === 'journal_entries' &&
          operation.mutationAction !== 'insert',
      )
      .every((operation) =>
        operation.filters.some(
          ([kind, column, value]) =>
            kind === 'eq' && column === 'user_id' && value === userId,
        ),
      ),
  );
});

test('journal service normalizes timestamps returned by the database', async () => {
  const { client } = createRecordingClient((state) => {
    if (state.mutationAction === 'insert') {
      return {
        data: {
          ...baseEntry,
          created_at: '2026-07-18 08:15:00+00',
          updated_at: '2026-07-18 08:16:00+00',
        },
        error: null,
      };
    }

    return { data: [baseEntry], error: null };
  });

  const service = createJournalService({
    createClient: () => client,
  });

  const created = await service.createEntry({
    user: {
      id: userId,
      email: 'jesica@example.com',
      email_confirmed_at: '2026-07-16T00:00:00Z',
    },
    accessToken,
    entryData: {
      title: 'Entrada de prueba',
      content: 'Contenido de prueba',
      entry_date: '2026-07-18',
    },
  });

  assert.equal(created.created_at, '2026-07-18T08:15:00.000Z');
  assert.equal(created.updated_at, '2026-07-18T08:16:00.000Z');
});

test('journal service rejects missing owned entries', async () => {
  const { client } = createRecordingClient(() => ({ data: null, error: null }));
  const service = createJournalService({
    createClient: () => client,
  });

  await assert.rejects(
    () =>
      service.getEntry({
        user: {
          id: userId,
          email: 'jesica@example.com',
          email_confirmed_at: '2026-07-16T00:00:00Z',
        },
        accessToken,
        entryId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
      }),
    (error) => error.statusCode === 404 && error.code === 'RESOURCE_NOT_FOUND',
  );

  await assert.rejects(
    () =>
      service.updateEntry({
        user: {
          id: userId,
          email: 'jesica@example.com',
          email_confirmed_at: '2026-07-16T00:00:00Z',
        },
        accessToken,
        entryId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
        entryData: {
          title: 'Editada',
        },
      }),
    (error) => error.statusCode === 404 && error.code === 'RESOURCE_NOT_FOUND',
  );

  await assert.rejects(
    () =>
      service.deleteEntry({
        user: {
          id: userId,
          email: 'jesica@example.com',
          email_confirmed_at: '2026-07-16T00:00:00Z',
        },
        accessToken,
        entryId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
      }),
    (error) => error.statusCode === 404 && error.code === 'RESOURCE_NOT_FOUND',
  );
});
