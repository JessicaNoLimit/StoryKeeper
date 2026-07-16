import http from 'node:http';
import { pathToFileURL } from 'node:url';
import { createApp } from './app.js';
import { env } from './config/env.js';

const app = createApp();
const server = http.createServer(app);

function shutdown(signal) {
  return new Promise((resolve) => {
    server.close(() => {
      resolve(signal);
    });
  });
}

async function start() {
  server.listen(env.PORT, () => {
    console.log(`Backend listening on http://localhost:${env.PORT}`);
  });

  process.on('SIGINT', async () => {
    await shutdown('SIGINT');
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    await shutdown('SIGTERM');
    process.exit(0);
  });
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  start();
}

export { app, server, start };
