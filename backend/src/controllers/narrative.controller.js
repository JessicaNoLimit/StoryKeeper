import {
  narrativeSceneGenerateResponseSchema,
  narrativeSceneResponseSchema,
} from '../schemas/narrative.schema.js';
import { journalIdParamSchema } from '../schemas/journal.schema.js';
import { narrativeService } from '../services/narrative.service.js';

function parseOrThrow(schema, payload) {
  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    const error = new Error('Datos inv\u00e1lidos');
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

export function createNarrativeController({ service = narrativeService } = {}) {
  return {
    async getNarrative(req, res, next) {
      try {
        const params = parseOrThrow(journalIdParamSchema, req.params);
        const data = await service.getNarrativeByEntryId({
          user: req.auth.user,
          accessToken: req.auth.accessToken,
          entryId: params.entry_id,
        });

        return res.json(
          narrativeSceneResponseSchema.parse({
            success: true,
            data,
          }),
        );
      } catch (error) {
        return next(error);
      }
    },

    async generateNarrative(req, res, next) {
      try {
        const params = parseOrThrow(journalIdParamSchema, req.params);
        const data = await service.generateNarrativeForEntry({
          user: req.auth.user,
          accessToken: req.auth.accessToken,
          entryId: params.entry_id,
        });

        return res.json(
          narrativeSceneGenerateResponseSchema.parse({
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

export const narrativeController = createNarrativeController();
