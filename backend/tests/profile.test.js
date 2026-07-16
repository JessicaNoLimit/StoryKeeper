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

const { createApp } = await import('../src/app.js');
const { createProfileController } =
  await import('../src/controllers/profile.controller.js');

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

test('GET /api/v1/profile returns the current profile when authenticated', async () => {
  const userId = '11111111-1111-4111-8111-111111111111';
  const controller = createProfileController({
    service: {
      async getProfile({ user }) {
        assert.equal(user.id, userId);
        return {
          id: userId,
          display_name: 'Jesica',
          email: 'jesica@example.com',
          email_verified: true,
          onboarding_completed: false,
        };
      },
      async updateProfile() {
        throw new Error('No debería llamarse');
      },
    },
  });

  const app = createApp({
    authenticate: async (req, _res, next) => {
      req.auth = {
        user: {
          id: userId,
          email: 'jesica@example.com',
          email_confirmed_at: '2026-07-16T00:00:00Z',
        },
        accessToken: 'token-1',
      };
      return next();
    },
    controller,
  });
  const server = http.createServer(app);

  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/v1/profile`, {
      headers: {
        Authorization: 'Bearer token-1',
      },
    });
    const payload = await response.json();

    assert.equal(response.status, 200);
    assert.deepEqual(payload, {
      success: true,
      data: {
        id: userId,
        display_name: 'Jesica',
        email: 'jesica@example.com',
        email_verified: true,
        onboarding_completed: false,
      },
    });
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('PATCH /api/v1/profile rejects unexpected fields such as user_id', async () => {
  const userId = '11111111-1111-4111-8111-111111111111';
  let updateCalled = false;
  const controller = createProfileController({
    service: {
      async getProfile() {
        return {
          id: userId,
          display_name: 'Jesica',
          email: 'jesica@example.com',
          email_verified: true,
          onboarding_completed: false,
        };
      },
      async updateProfile() {
        updateCalled = true;
        return {
          id: userId,
          display_name: 'Jesica',
          email: 'jesica@example.com',
          email_verified: true,
          onboarding_completed: false,
        };
      },
    },
  });

  const app = createApp({
    authenticate: async (req, _res, next) => {
      req.auth = {
        user: {
          id: userId,
          email: 'jesica@example.com',
          email_confirmed_at: '2026-07-16T00:00:00Z',
        },
        accessToken: 'token-1',
      };
      return next();
    },
    controller,
  });
  const server = http.createServer(app);

  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/v1/profile`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer token-1',
      },
      body: JSON.stringify({
        display_name: 'Nuevo nombre',
        user_id: 'otro-usuario',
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
