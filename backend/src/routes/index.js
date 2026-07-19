import { Router } from 'express';
import { healthRouter } from './health.routes.js';
import { createProfileRouter } from './profile.routes.js';
import { createJournalRouter } from './journal.routes.js';

export function createApiRouter(dependencies = {}) {
  const router = Router();
  const { authenticate, controller, journalController, narrativeController } =
    dependencies;

  router.use('/health', healthRouter);
  router.use('/profile', createProfileRouter({ authenticate, controller }));
  router.use(
    '/',
    createJournalRouter({
      authenticate,
      controller: journalController,
      narrativeController,
    }),
  );

  return router;
}

export const apiRouter = createApiRouter();
