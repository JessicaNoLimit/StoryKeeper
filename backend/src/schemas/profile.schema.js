import { z } from 'zod';

const narrativeToneValues = [
  'intimo',
  'calido',
  'reflexivo',
  'ligero',
  'poetico',
];
const symbolicFantasyValues = ['ninguna', 'sutil', 'moderada'];
const skinToneValues = ['muy_clara', 'clara', 'media', 'morena', 'oscura'];
const hairStyleValues = [
  'corto',
  'media_melena',
  'largo',
  'rizado',
  'recogido',
  'rapado',
];
const hairColorValues = [
  'negro',
  'castano_oscuro',
  'castano',
  'rubio',
  'pelirrojo',
  'gris',
  'fantasia',
];
const eyeColorValues = ['marron', 'verde', 'azul', 'gris', 'avellana', 'negro'];
const clothingStyleValues = [
  'casual',
  'elegante',
  'comoda',
  'deportiva',
  'creativa',
  'clasica',
];

const supportedTimezones =
  typeof Intl.supportedValuesOf === 'function'
    ? new Set(Intl.supportedValuesOf('timeZone'))
    : new Set();

function isValidTimezone(value) {
  return value === 'UTC' || supportedTimezones.has(value);
}

function isValidDateString(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const parsed = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value)
  );
}

function isValidLocale(value) {
  try {
    return Intl.getCanonicalLocales(value).length > 0;
  } catch {
    return false;
  }
}

const trimmedRequiredText = (label, max = 80) =>
  z
    .string()
    .trim()
    .min(1, `${label} es obligatorio`)
    .max(max, `${label} es demasiado largo`);

const optionalShortText = z.preprocess(
  (value) => (typeof value === 'string' && value.trim() === '' ? null : value),
  z.string().trim().max(240, 'La descripción es demasiado larga').nullable(),
);

const optionalDate = z.preprocess(
  (value) => (value === '' ? null : value),
  z
    .string()
    .refine(isValidDateString, {
      message: 'La fecha debe tener un formato válido',
    })
    .nullable(),
);

const timezoneSchema = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .refine(isValidTimezone, {
    message: 'La zona horaria no es válida',
  });

const localeSchema = z.string().trim().min(2).max(20).refine(isValidLocale, {
  message: 'El idioma no es válido',
});

const narrativeToneSchema = z.enum(narrativeToneValues);

const symbolicFantasySchema = z.enum(symbolicFantasyValues);

const skinToneSchema = z.enum(skinToneValues);

const hairStyleSchema = z.enum(hairStyleValues);

const hairColorSchema = z.enum(hairColorValues);

const eyeColorSchema = z.enum(eyeColorValues);

const clothingStyleSchema = z.enum(clothingStyleValues);

const profileEditableSchema = z.object({
  display_name: trimmedRequiredText('El nombre visible'),
  real_name: trimmedRequiredText('El nombre real'),
  protagonist_name: trimmedRequiredText('El nombre del protagonista'),
  protagonist_description: optionalShortText,
  birth_date: optionalDate,
  timezone: timezoneSchema,
  locale: localeSchema,
  narrative_tone: narrativeToneSchema,
  symbolic_fantasy_level: symbolicFantasySchema,
  skin_tone: skinToneSchema,
  hair_style: hairStyleSchema,
  hair_color: hairColorSchema,
  eye_color: eyeColorSchema,
  clothing_style: clothingStyleSchema,
});

export const profileUpdateSchema = profileEditableSchema.strict();

export const profileResponseSchema = z.object({
  success: z.literal(true),
  data: profileEditableSchema
    .extend({
      id: z.string().uuid(),
      email: z.string().email(),
      email_verified: z.boolean(),
      onboarding_completed: z.boolean(),
    })
    .strict(),
});

export const profileSchema = profileEditableSchema;
