import { z } from 'zod';

export const profileUpdateSchema = z
  .object({
    display_name: z.string().trim().min(1, 'Escribe un nombre').max(80),
  })
  .strict();

export const profileResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    id: z.string().uuid(),
    display_name: z.string(),
    email: z.string().email(),
    email_verified: z.boolean(),
    onboarding_completed: z.boolean(),
  }),
});
