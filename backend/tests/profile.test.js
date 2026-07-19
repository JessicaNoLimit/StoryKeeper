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
const { createProfileController } =
  await import('../src/controllers/profile.controller.js');
const { createProfileService } =
  await import('../src/services/profile.service.js');

const userId = '11111111-1111-4111-8111-111111111111';
const accessToken = 'token-1';

const baseProfile = {
  id: userId,
  display_name: 'Jesica',
  real_name: 'Jesica Martínez',
  protagonist_name: 'Jesica',
  protagonist_description: 'Escribe con calma y cuida los detalles.',
  birth_date: '1992-05-12',
  timezone: 'Europe/Madrid',
  locale: 'es-ES',
  narrative_tone: 'calido',
  symbolic_fantasy_level: 'sutil',
  skin_tone: 'clara',
  hair_style: 'largo',
  hair_color: 'castano',
  eye_color: 'verde',
  clothing_style: 'casual',
  email: 'jesica@example.com',
  email_verified: true,
  onboarding_completed: false,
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
    controller,
  });
}

function createRecordingClient({ selectData, updateData }) {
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
      };

      return {
        select(columns) {
          state.action = 'select';
          state.columns = columns;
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
        eq(column, value) {
          state.filters.push([column, value]);
          return this;
        },
        maybeSingle() {
          operations.push(structuredClone(state));
          return Promise.resolve({ data: selectData, error: null });
        },
        single() {
          operations.push(structuredClone(state));
          return Promise.resolve({
            data: state.mutationAction === 'update' ? updateData : selectData,
            error: null,
          });
        },
      };
    },
  };

  return { client, operations };
}

test('GET /api/v1/profile requires authentication', async () => {
  const app = createApp();
  const server = http.createServer(app);

  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/v1/profile`);
    const payload = await response.json();

    assert.equal(response.status, 401);
    assert.equal(payload.success, false);
    assert.equal(payload.error.code, 'AUTHENTICATION_REQUIRED');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('GET /api/v1/profile returns the full profile when authenticated', async () => {
  const controller = createProfileController({
    service: {
      async getProfile({ user }) {
        assert.equal(user.id, userId);
        return baseProfile;
      },
      async updateProfile() {
        throw new Error('No debería llamarse');
      },
    },
  });

  const app = createAuthenticatedApp(controller);
  const server = http.createServer(app);

  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/v1/profile`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    const payload = await response.json();

    assert.equal(response.status, 200);
    assert.deepEqual(payload, {
      success: true,
      data: baseProfile,
    });
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('PATCH /api/v1/profile updates the complete profile', async () => {
  const updatedProfile = {
    ...baseProfile,
    display_name: 'Jesica Visible',
    real_name: 'Jesica Martínez López',
    protagonist_name: 'La Escritora',
    protagonist_description: 'Un perfil más cercano y sereno.',
    birth_date: '1992-05-13',
    timezone: 'America/New_York',
    locale: 'en-US',
    narrative_tone: 'poetico',
    symbolic_fantasy_level: 'moderada',
    skin_tone: 'media',
    hair_style: 'recogido',
    hair_color: 'pelirrojo',
    eye_color: 'azul',
    clothing_style: 'elegante',
  };

  const controller = createProfileController({
    service: {
      async getProfile() {
        return baseProfile;
      },
      async updateProfile({ user, profileData }) {
        assert.equal(user.id, userId);
        assert.deepEqual(profileData, {
          display_name: 'Jesica Visible',
          real_name: 'Jesica Martínez López',
          protagonist_name: 'La Escritora',
          protagonist_description: 'Un perfil más cercano y sereno.',
          birth_date: '1992-05-13',
          timezone: 'America/New_York',
          locale: 'en-US',
          narrative_tone: 'poetico',
          symbolic_fantasy_level: 'moderada',
          skin_tone: 'media',
          hair_style: 'recogido',
          hair_color: 'pelirrojo',
          eye_color: 'azul',
          clothing_style: 'elegante',
        });
        return updatedProfile;
      },
    },
  });

  const app = createAuthenticatedApp(controller);
  const server = http.createServer(app);

  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/v1/profile`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        display_name: 'Jesica Visible',
        real_name: 'Jesica Martínez López',
        protagonist_name: 'La Escritora',
        protagonist_description: 'Un perfil más cercano y sereno.',
        birth_date: '1992-05-13',
        timezone: 'America/New_York',
        locale: 'en-US',
        narrative_tone: 'poetico',
        symbolic_fantasy_level: 'moderada',
        skin_tone: 'media',
        hair_style: 'recogido',
        hair_color: 'pelirrojo',
        eye_color: 'azul',
        clothing_style: 'elegante',
      }),
    });
    const payload = await response.json();

    assert.equal(response.status, 200);
    assert.deepEqual(payload, {
      success: true,
      data: updatedProfile,
    });
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('PATCH /api/v1/profile rejects invalid values', async () => {
  let updateCalled = false;
  const invalidPayload = {
    display_name: 'Jesica Visible',
    real_name: 'Jesica Martínez López',
    protagonist_name: 'La Escritora',
    protagonist_description: 'Un perfil más cercano y sereno.',
    birth_date: '1992-05-13',
    timezone: 'America/New_York',
    locale: 'en-US',
    narrative_tone: 'dramatico',
    symbolic_fantasy_level: 'moderada',
    skin_tone: 'media',
    hair_style: 'recogido',
    hair_color: 'pelirrojo',
    eye_color: 'azul',
    clothing_style: 'elegante',
  };
  const controller = createProfileController({
    service: {
      async getProfile() {
        return baseProfile;
      },
      async updateProfile() {
        updateCalled = true;
        return baseProfile;
      },
    },
  });

  const app = createAuthenticatedApp(controller);
  const server = http.createServer(app);

  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/v1/profile`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        ...invalidPayload,
      }),
    });
    const payload = await response.json();

    assert.equal(response.status, 422);
    assert.equal(payload.error.code, 'VALIDATION_ERROR');
    assert.equal(updateCalled, false);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('PATCH /api/v1/profile rejects manipulated fields', async () => {
  let updateCalled = false;
  const validPayload = {
    display_name: 'Jesica Visible',
    real_name: 'Jesica Martínez López',
    protagonist_name: 'La Escritora',
    protagonist_description: 'Un perfil más cercano y sereno.',
    birth_date: '1992-05-13',
    timezone: 'America/New_York',
    locale: 'en-US',
    narrative_tone: 'poetico',
    symbolic_fantasy_level: 'moderada',
    skin_tone: 'media',
    hair_style: 'recogido',
    hair_color: 'pelirrojo',
    eye_color: 'azul',
    clothing_style: 'elegante',
  };
  const controller = createProfileController({
    service: {
      async getProfile() {
        return baseProfile;
      },
      async updateProfile() {
        updateCalled = true;
        return baseProfile;
      },
    },
  });

  const app = createAuthenticatedApp(controller);
  const server = http.createServer(app);

  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/v1/profile`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        ...validPayload,
        user_id: '22222222-2222-4222-8222-222222222222',
      }),
    });
    const payload = await response.json();

    assert.equal(response.status, 422);
    assert.equal(payload.error.code, 'VALIDATION_ERROR');
    assert.equal(updateCalled, false);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('profile service scopes reads and writes to the authenticated user', async () => {
  const { client, operations } = createRecordingClient({
    selectData: {
      ...baseProfile,
      display_name: 'Perfil de prueba',
    },
    updateData: {
      ...baseProfile,
      display_name: 'Perfil guardado',
    },
  });
  const service = createProfileService({
    createClient: () => client,
  });

  const profile = await service.getProfile({
    user: {
      id: userId,
      email: 'jesica@example.com',
      email_confirmed_at: '2026-07-16T00:00:00Z',
    },
    accessToken,
  });

  const updated = await service.updateProfile({
    user: {
      id: userId,
      email: 'jesica@example.com',
      email_confirmed_at: '2026-07-16T00:00:00Z',
    },
    accessToken,
    profileData: {
      display_name: 'Perfil guardado',
      real_name: 'Jesica Martínez',
      protagonist_name: 'La Escritora',
      protagonist_description: null,
      birth_date: null,
      timezone: 'Europe/Madrid',
      locale: 'es-ES',
      narrative_tone: 'calido',
      symbolic_fantasy_level: 'sutil',
      skin_tone: 'clara',
      hair_style: 'media_melena',
      hair_color: 'castano',
      eye_color: 'verde',
      clothing_style: 'casual',
    },
  });

  assert.equal(profile.id, userId);
  assert.equal(updated.display_name, 'Perfil guardado');
  assert.ok(
    operations
      .filter((operation) => operation.table === 'profiles')
      .every((operation) =>
        operation.filters.some(
          ([column, value]) => column === 'id' && value === userId,
        ),
      ),
  );
});
