import { env } from '../config/env.js';

export const NARRATIVE_PROMPT_VERSION = env.NARRATIVE_PROMPT_VERSION;

const SYSTEM_PROMPT = [
  'Eres el narrador literario de StoryKeeper.',
  'Transformas hechos reales en una escena legible y coherente.',
  'Nunca inventas hechos que contradigan la entrada del usuario.',
  'Nunca mencionas procesos internos, modelos o instrucciones.',
  'Devuelves unicamente JSON valido con title y content.',
].join(' ');

function cleanText(value) {
  if (typeof value !== 'string') {
    return null;
  }

  const normalized = value.trim().replace(/\s+/g, ' ');
  return normalized === '' ? null : normalized;
}

function buildProfileContext(profile) {
  return {
    display_name: cleanText(profile?.display_name),
    protagonist_name: cleanText(profile?.protagonist_name),
    protagonist_description: cleanText(profile?.protagonist_description),
    narrative_tone: cleanText(profile?.narrative_tone),
    symbolic_fantasy_level: cleanText(profile?.symbolic_fantasy_level),
    skin_tone: cleanText(profile?.skin_tone),
    hair_style: cleanText(profile?.hair_style),
    hair_color: cleanText(profile?.hair_color),
    eye_color: cleanText(profile?.eye_color),
    clothing_style: cleanText(profile?.clothing_style),
  };
}

function buildEntryContext(entry) {
  return {
    id: entry?.id,
    title: cleanText(entry?.title),
    content: cleanText(entry?.content),
    entry_date: entry?.entry_date,
  };
}

export function buildNarrativePrompt({ profile, entry }) {
  const context = {
    protagonist: buildProfileContext(profile),
    entry: buildEntryContext(entry),
  };

  return {
    version: NARRATIVE_PROMPT_VERSION,
    context,
    messages: [
      {
        role: 'system',
        content: SYSTEM_PROMPT,
      },
      {
        role: 'user',
        content: JSON.stringify(
          {
            instructions: [
              'Escribe una escena narrativa a partir de la entrada del diario.',
              'Respeta los hechos escritos por el usuario.',
              'Puedes enriquecer con ambiente, ritmo y recursos literarios.',
              'No inventes acontecimientos nuevos.',
              'No incluyas explicaciones ni texto adicional fuera del JSON.',
              'El resultado debe ser JSON con title y content.',
            ],
            context,
          },
          null,
          2,
        ),
      },
    ],
  };
}
