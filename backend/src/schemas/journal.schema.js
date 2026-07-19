import { z } from 'zod';
import { isValidDateString } from '../utils/date.js';

const diaryDateSchema = z.string().trim().refine(isValidDateString, {
  message: 'La fecha debe tener un formato v\u00e1lido',
});

const diaryTitleSchema = z.preprocess((value) => {
  if (typeof value !== 'string') {
    return value;
  }

  const trimmed = value.trim();
  return trimmed === '' ? null : trimmed;
}, z.string().trim().max(120, 'El t\u00edtulo es demasiado largo').nullable());

const diaryContentSchema = z
  .string()
  .trim()
  .min(1, 'El contenido es obligatorio')
  .max(12000, 'El contenido es demasiado largo');

const diaryEntrySchema = z
  .object({
    id: z.string().uuid(),
    user_id: z.string().uuid(),
    title: z.string().trim().max(120).nullable(),
    content: z.string(),
    entry_date: diaryDateSchema,
    created_at: z.string().datetime(),
    updated_at: z.string().datetime(),
  })
  .strict();

export { diaryEntrySchema as journalEntryDataSchema };

export const journalEntryCreateSchema = z
  .object({
    title: diaryTitleSchema.default(null),
    content: diaryContentSchema,
    entry_date: diaryDateSchema,
  })
  .strict();

export const journalEntryUpdateSchema = z
  .object({
    title: diaryTitleSchema.optional(),
    content: diaryContentSchema.optional(),
    entry_date: diaryDateSchema.optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.title !== undefined ||
      data.content !== undefined ||
      data.entry_date !== undefined,
    {
      message: 'Debes modificar al menos un campo',
    },
  );

export const journalListQuerySchema = z
  .object({
    date: diaryDateSchema.optional(),
    start_date: diaryDateSchema.optional(),
    end_date: diaryDateSchema.optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(50).default(20),
  })
  .strict()
  .refine(
    (data) =>
      !data.start_date || !data.end_date || data.start_date <= data.end_date,
    {
      message: 'La fecha inicial no puede ser posterior a la final',
    },
  );

export const journalCalendarQuerySchema = z
  .object({
    year: z.coerce.number().int().min(2000).max(2100).optional(),
    month: z.coerce.number().int().min(1).max(12).optional(),
  })
  .strict();

export const journalDateParamSchema = z
  .object({
    date: diaryDateSchema,
  })
  .strict();

export const journalIdParamSchema = z
  .object({
    entry_id: z.string().uuid(),
  })
  .strict();

export const journalEntryResponseSchema = z.object({
  success: z.literal(true),
  data: diaryEntrySchema,
});

export const journalEntriesListResponseSchema = z.object({
  success: z.literal(true),
  data: z.array(diaryEntrySchema),
  pagination: z.object({
    page: z.number().int().positive(),
    limit: z.number().int().positive(),
    total: z.number().int().nonnegative(),
    total_pages: z.number().int().nonnegative(),
  }),
});

export const journalDailyStoryResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    date: diaryDateSchema,
    entries_count: z.number().int().nonnegative(),
    entries: z.array(diaryEntrySchema),
  }),
});

export const journalActivityDaysResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    year: z.number().int(),
    month: z.number().int(),
    days: z.array(
      z
        .object({
          date: diaryDateSchema,
          entries_count: z.number().int().nonnegative(),
        })
        .strict(),
    ),
  }),
});
