import 'dotenv/config';
import { z } from 'zod';

const emptyToUndefined = (value) => (value === '' ? undefined : value);
const requiredString = z.preprocess(emptyToUndefined, z.string().min(1));
const requiredUrl = z.preprocess(emptyToUndefined, z.string().url());
const optionalString = z.preprocess(
  emptyToUndefined,
  z.string().min(1).optional(),
);
const optionalUrl = z.preprocess(emptyToUndefined, z.string().url().optional());

const envSchema = z.object({
  NODE_ENV: z.preprocess(
    emptyToUndefined,
    z.enum(['development', 'test', 'production']).default('development'),
  ),
  PORT: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().positive().default(3000),
  ),
  FRONTEND_URL: requiredUrl,
  SUPABASE_URL: requiredUrl,
  SUPABASE_ANON_KEY: requiredString,
  SUPABASE_SERVICE_ROLE_KEY: optionalString,
  NARRATIVE_PROVIDER: z
    .preprocess(
      emptyToUndefined,
      z.enum(['groq', 'local', 'openai-compatible']).default('groq'),
    )
    .optional()
    .default('groq'),
  GROQ_API_KEY: optionalString,
  GROQ_MODEL: optionalString.default('llama-3.3-70b-versatile'),
  NARRATIVE_MODEL: optionalString,
  NARRATIVE_API_BASE_URL: optionalUrl,
  NARRATIVE_API_KEY: optionalString,
  NARRATIVE_PROMPT_VERSION: z
    .preprocess(emptyToUndefined, z.string().min(1))
    .optional()
    .default('narrative-v1'),
});

const parsedEnv = envSchema
  .superRefine((values, context) => {
    if (values.NARRATIVE_PROVIDER === 'groq' && !values.GROQ_API_KEY) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['GROQ_API_KEY'],
        message: 'GROQ_API_KEY es obligatoria cuando NARRATIVE_PROVIDER=groq',
      });
    }
  })
  .safeParse(process.env);

if (!parsedEnv.success) {
  const missingKeys = parsedEnv.error.issues
    .map((issue) => issue.path.join('.'))
    .join(', ');
  throw new Error(
    `Invalid environment variables. Revisa estas claves: ${missingKeys}`,
  );
}

export const env = parsedEnv.data;
