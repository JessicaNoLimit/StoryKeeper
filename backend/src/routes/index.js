import { Router } from 'express';
import { healthRouter } from './health.routes.js';
import { createProfileRouter } from './profile.routes.js';

export function createApiRouter(dependencies = {}) {
  const router = Router();

  router.use('/health', healthRouter);
  router.use('/profile', createProfileRouter(dependencies));

  return router;
}

export const apiRouter = createApiRouter();
