import 'dotenv/config';
import { z } from 'zod';

const emptyToUndefined = (value) => (value === '' ? undefined : value);
const requiredString = z.preprocess(emptyToUndefined, z.string().min(1));
const requiredUrl = z.preprocess(emptyToUndefined, z.string().url());
const optionalString = z.preprocess(
  emptyToUndefined,
  z.string().min(1).optional(),
);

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
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  const missingKeys = parsedEnv.error.issues
    .map((issue) => issue.path.join('.'))
    .join(', ');
  throw new Error(
    `Invalid environment variables. Revisa estas claves: ${missingKeys}`,
  );
}

export const env = parsedEnv.data;
