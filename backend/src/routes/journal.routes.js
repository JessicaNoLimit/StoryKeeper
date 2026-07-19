import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.js';
import { journalController } from '../controllers/journal.controller.js';
import { narrativeController } from '../controllers/narrative.controller.js';

export function createJournalRouter({
  authenticate = authMiddleware,
  controller = journalController,
  narrativeController: narrativeHandler = narrativeController,
} = {}) {
  const router = Router();

  router.use(authenticate);
  router.get('/entries', controller.listEntries);
  router.post('/entries', controller.createEntry);
  router.get('/entries/:entry_id', controller.getEntry);
  router.get('/entries/:entry_id/narrative', narrativeHandler.getNarrative);
  router.post(
    '/entries/:entry_id/narrative/generate',
    narrativeHandler.generateNarrative,
  );
  router.patch('/entries/:entry_id', controller.updateEntry);
  router.delete('/entries/:entry_id', controller.deleteEntry);
  router.get('/daily-stories', controller.listActivityDays);
  router.get('/daily-stories/:date', controller.getDailyStory);

  return router;
}

export const journalRouter = createJournalRouter();
