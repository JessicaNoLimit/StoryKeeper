import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';

process.env.NODE_ENV = process.env.NODE_ENV || 'test';
process.env.PORT = process.env.PORT || '0';
process.env.FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

const { createApp } = await import('../src/app.js');

test('GET /api/v1/health returns ok', async () => {
  const app = createApp();
  const server = http.createServer(app);

  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/v1/health`);
    const payload = await response.json();

    assert.equal(response.status, 200);
    assert.deepEqual(payload, {
      success: true,
      data: {
        status: 'ok',
      },
    });
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
