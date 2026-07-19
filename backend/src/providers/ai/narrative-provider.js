import { env } from '../../config/env.js';
import { createHttpError } from '../../utils/http-error.js';
import { GroqNarrativeProvider } from './groq-narrative-provider.js';
import { LocalNarrativeProvider } from './local-narrative-provider.js';
import { OpenAICompatibleNarrativeProvider } from './openai-compatible-narrative-provider.js';

export class NarrativeProvider {
  async generateNarrative() {
    throw new Error('NarrativeProvider not implemented');
  }
}

function logNarrativeProviderSelection(provider) {
  if (process.env.NODE_ENV !== 'development') {
    return provider;
  }

  console.info(`Narrative generation provider: ${provider.name}`);
  console.info(
    `Narrative generation model: ${provider.model || 'not-configured'}`,
  );

  return provider;
}

export function createNarrativeProvider(config = env) {
  switch (config.NARRATIVE_PROVIDER) {
    case 'groq':
      return logNarrativeProviderSelection(
        new GroqNarrativeProvider({
          apiKey: config.GROQ_API_KEY,
          model: config.GROQ_MODEL,
        }),
      );
    case 'local':
      return logNarrativeProviderSelection(
        new LocalNarrativeProvider({
          model: config.NARRATIVE_MODEL || 'local-narrative-v1',
        }),
      );
    case 'openai-compatible':
      return logNarrativeProviderSelection(
        new OpenAICompatibleNarrativeProvider({
          apiKey: config.NARRATIVE_API_KEY,
          baseUrl: config.NARRATIVE_API_BASE_URL,
          model: config.NARRATIVE_MODEL,
        }),
      );
    default:
      throw createHttpError(
        500,
        'INVALID_NARRATIVE_PROVIDER',
        'El proveedor narrativo configurado no es valido',
      );
  }
}
