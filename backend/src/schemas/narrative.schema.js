import { z } from 'zod';
import { journalEntryDataSchema } from './journal.schema.js';

export const narrativeGenerationStatusSchema = z.enum([
  'pending',
  'processing',
  'completed',
  'failed',
]);

const narrativeTimestampSchema = z.string().datetime().nullable();

export const narrativeSceneSchema = z
  .object({
    id: z.string().uuid(),
    user_id: z.string().uuid(),
    journal_entry_id: z.string().uuid(),
    title: z.string().trim().max(160).nullable(),
    content: z.string().trim().max(12000).nullable(),
    generation_status: narrativeGenerationStatusSchema,
    provider: z.string().trim().max(80).nullable(),
    model: z.string().trim().max(120).nullable(),
    prompt_version: z.string().trim().max(80),
    generation_attempts: z.number().int().nonnegative(),
    last_error_code: z.string().trim().max(80).nullable(),
    generation_started_at: narrativeTimestampSchema,
    generated_at: narrativeTimestampSchema,
    created_at: z.string().datetime(),
    updated_at: z.string().datetime(),
  })
  .strict();

export const narrativeSceneResponseSchema = z.object({
  success: z.literal(true),
  data: narrativeSceneSchema.nullable(),
});

export const narrativeSceneGenerateResponseSchema = z.object({
  success: z.literal(true),
  data: narrativeSceneSchema,
});

export const journalEntryWithNarrativeStatusSchema = journalEntryDataSchema
  .extend({
    narrative_status: narrativeGenerationStatusSchema.optional(),
    narrative_error_code: z.string().trim().max(80).nullable().optional(),
  })
  .strict();

export const journalEntryCreateResponseSchema = z.object({
  success: z.literal(true),
  data: journalEntryWithNarrativeStatusSchema,
});
