import 'dotenv/config';
import { z } from 'zod';

const optionalSecret = z.union([z.string().min(1), z.literal('')]).default('');
const emptyToUndefined = (value) => (value === '' ? undefined : value);

const envSchema = z.object({
  NODE_ENV: z.preprocess(
    emptyToUndefined,
    z.enum(['development', 'test', 'production']).default('development'),
  ),
  PORT: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().positive().default(3000),
  ),
  FRONTEND_URL: z.string().url(),
  SUPABASE_URL: optionalSecret,
  SUPABASE_ANON_KEY: optionalSecret,
  SUPABASE_SERVICE_ROLE_KEY: optionalSecret,
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  const missingKeys = parsedEnv.error.issues
    .map((issue) => issue.path.join('.'))
    .join(', ');
  throw new Error(`Invalid environment variables: ${missingKeys}`);
}

export const env = parsedEnv.data;
