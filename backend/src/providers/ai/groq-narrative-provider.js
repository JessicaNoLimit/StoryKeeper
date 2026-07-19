import { OpenAICompatibleNarrativeProvider } from './openai-compatible-narrative-provider.js';

const GROQ_BASE_URL = 'https://api.groq.com/openai/v1';
const DEFAULT_GROQ_MODEL = 'llama-3.3-70b-versatile';

export class GroqNarrativeProvider extends OpenAICompatibleNarrativeProvider {
  constructor(options = {}) {
    super({
      name: 'groq',
      apiKey: options.apiKey,
      baseUrl: options.baseUrl || GROQ_BASE_URL,
      model: options.model || DEFAULT_GROQ_MODEL,
      maxTokens: options.maxTokens || 1200,
    });
  }
}
