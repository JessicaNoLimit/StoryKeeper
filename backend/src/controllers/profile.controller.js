import {
  profileResponseSchema,
  profileUpdateSchema,
} from '../schemas/profile.schema.js';
import { profileService } from '../services/profile.service.js';

function parseOrThrow(schema, payload) {
  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    const error = new Error('Datos invalidos');
    error.statusCode = 422;
    error.code = 'VALIDATION_ERROR';
    if (process.env.NODE_ENV !== 'production') {
      error.details = parsed.error.issues.map(({ code, path, message }) => ({
        code,
        path,
        message,
      }));
    }
    throw error;
  }

  return parsed.data;
}

export function createProfileController({ service = profileService } = {}) {
  return {
    async getProfile(req, res, next) {
      try {
        const data = await service.getProfile({
          user: req.auth.user,
          accessToken: req.auth.accessToken,
        });

        return res.json(
          profileResponseSchema.parse({
            success: true,
            data,
          }),
        );
      } catch (error) {
        return next(error);
      }
    },

    async updateProfile(req, res, next) {
      try {
        const body = parseOrThrow(profileUpdateSchema, req.body);
        const data = await service.updateProfile({
          user: req.auth.user,
          accessToken: req.auth.accessToken,
          profileData: body,
        });

        return res.json(
          profileResponseSchema.parse({
            success: true,
            data,
          }),
        );
      } catch (error) {
        return next(error);
      }
    },
  };
}

export const profileController = createProfileController();
