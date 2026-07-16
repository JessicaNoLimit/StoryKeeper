import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.js';
import { profileController } from '../controllers/profile.controller.js';

export function createProfileRouter({
  authenticate = authMiddleware,
  controller = profileController,
} = {}) {
  const router = Router();

  router.use(authenticate);
  router.get('/', controller.getProfile);
  router.patch('/', controller.updateProfile);

  return router;
}

export const profileRouter = createProfileRouter();
