import {
  journalActivityDaysResponseSchema,
  journalDailyStoryResponseSchema,
  journalEntriesListResponseSchema,
  journalEntryCreateSchema,
  journalEntryResponseSchema,
  journalEntryUpdateSchema,
  journalCalendarQuerySchema,
  journalDateParamSchema,
  journalIdParamSchema,
  journalListQuerySchema,
} from '../schemas/journal.schema.js';
import { journalService } from '../services/journal.service.js';
import { journalEntryCreateResponseSchema } from '../schemas/narrative.schema.js';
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

export function createJournalController({
  service = journalService,
  narrativeService = null,
} = {}) {
  return {
    async listEntries(req, res, next) {
      try {
        const filters = parseOrThrow(journalListQuerySchema, req.query);
        const data = await service.listEntries({
          user: req.auth.user,
          accessToken: req.auth.accessToken,
          filters,
        });

        return res.json(
          journalEntriesListResponseSchema.parse({
            success: true,
            data: data.entries,
            pagination: data.pagination,
          }),
        );
      } catch (error) {
        return next(error);
      }
    },

    async createEntry(req, res, next) {
      try {
        const body = parseOrThrow(journalEntryCreateSchema, req.body);
        const data = await service.createEntry({
          user: req.auth.user,
          accessToken: req.auth.accessToken,
          entryData: body,
        });

        let narrativeStatus;
        let narrativeErrorCode;

        if (narrativeService?.generateNarrativeForEntry) {
          try {
            const narrative = await narrativeService.generateNarrativeForEntry({
              user: req.auth.user,
              accessToken: req.auth.accessToken,
              entryId: data.id,
            });

            narrativeStatus = narrative?.generation_status;
            narrativeErrorCode = narrative?.last_error_code ?? null;
          } catch (error) {
            narrativeStatus = 'failed';
            narrativeErrorCode = error?.code || 'INTERNAL_ERROR';
          }
        }

        return res.status(201).json(
          journalEntryCreateResponseSchema.parse({
            success: true,
            data: {
              ...data,
              ...(narrativeStatus
                ? {
                    narrative_status: narrativeStatus,
                    narrative_error_code: narrativeErrorCode,
                  }
                : {}),
            },
          }),
        );
      } catch (error) {
        return next(error);
      }
    },

    async getEntry(req, res, next) {
      try {
        const params = parseOrThrow(journalIdParamSchema, req.params);
        const data = await service.getEntry({
          user: req.auth.user,
          accessToken: req.auth.accessToken,
          entryId: params.entry_id,
        });

        return res.json(
          journalEntryResponseSchema.parse({
            success: true,
            data,
          }),
        );
      } catch (error) {
        return next(error);
      }
    },

    async updateEntry(req, res, next) {
      try {
        const params = parseOrThrow(journalIdParamSchema, req.params);
        const body = parseOrThrow(journalEntryUpdateSchema, req.body);
        const data = await service.updateEntry({
          user: req.auth.user,
          accessToken: req.auth.accessToken,
          entryId: params.entry_id,
          entryData: body,
        });

        return res.json(
          journalEntryResponseSchema.parse({
            success: true,
            data,
          }),
        );
      } catch (error) {
        return next(error);
      }
    },

    async deleteEntry(req, res, next) {
      try {
        const params = parseOrThrow(journalIdParamSchema, req.params);
        await service.deleteEntry({
          user: req.auth.user,
          accessToken: req.auth.accessToken,
          entryId: params.entry_id,
        });

        return res.status(204).send();
      } catch (error) {
        return next(error);
      }
    },

    async getDailyStory(req, res, next) {
      try {
        const params = parseOrThrow(journalDateParamSchema, req.params);
        const data = await service.getDailyStory({
          user: req.auth.user,
          accessToken: req.auth.accessToken,
          date: params.date,
        });

        return res.json(
          journalDailyStoryResponseSchema.parse({
            success: true,
            data,
          }),
        );
      } catch (error) {
        return next(error);
      }
    },

    async listActivityDays(req, res, next) {
      try {
        const filters = parseOrThrow(journalCalendarQuerySchema, req.query);
        const data = await service.listActivityDays({
          user: req.auth.user,
          accessToken: req.auth.accessToken,
          filters,
        });

        return res.json(
          journalActivityDaysResponseSchema.parse({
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

export const journalController = createJournalController({
  narrativeService,
});
