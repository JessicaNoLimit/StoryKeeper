import { createHttpError } from '../../utils/http-error.js';

function normalizeBaseUrl(baseUrl) {
  if (typeof baseUrl !== 'string') {
    return '';
  }

  return baseUrl.trim().replace(/\/+$/, '');
}

function extractNarrativePayload(rawContent) {
  if (typeof rawContent !== 'string') {
    throw createHttpError(
      502,
      'INVALID_GENERATION_RESPONSE',
      'La respuesta narrativa no tiene el formato esperado',
    );
  }

  const normalizedContent = rawContent.trim();
  if (!normalizedContent) {
    throw createHttpError(
      502,
      'INVALID_GENERATION_RESPONSE',
      'La respuesta narrativa no tiene el formato esperado',
    );
  }

  const fencedMatch = normalizedContent.match(
    /```(?:json)?\s*([\s\S]*?)\s*```/i,
  );
  const candidateContent = fencedMatch
    ? fencedMatch[1].trim()
    : normalizedContent;

  try {
    const payload = JSON.parse(candidateContent);
    if (
      !payload ||
      typeof payload.title !== 'string' ||
      typeof payload.content !== 'string'
    ) {
      throw new Error('Invalid payload');
    }

    return {
      title: payload.title.trim(),
      content: payload.content.trim(),
    };
  } catch {
    const startIndex = candidateContent.indexOf('{');
    const endIndex = candidateContent.lastIndexOf('}');

    if (startIndex >= 0 && endIndex > startIndex) {
      try {
        const payload = JSON.parse(
          candidateContent.slice(startIndex, endIndex + 1),
        );

        if (
          payload &&
          typeof payload.title === 'string' &&
          typeof payload.content === 'string'
        ) {
          return {
            title: payload.title.trim(),
            content: payload.content.trim(),
          };
        }
      } catch {
        // Se mantiene el error estándar de formato.
      }
    }

    throw createHttpError(
      502,
      'INVALID_GENERATION_RESPONSE',
      'La respuesta narrativa no tiene el formato esperado',
    );
  }
}

export class OpenAICompatibleNarrativeProvider {
  constructor(options = {}) {
    this.name = options.name || 'openai-compatible';
    this.model = options.model || '';
    this.apiKey = options.apiKey || '';
    this.baseUrl = normalizeBaseUrl(options.baseUrl);
    this.maxTokens = options.maxTokens || 1200;
  }

  async generateNarrative({ prompt }) {
    if (!this.apiKey || !this.baseUrl || !this.model) {
      throw createHttpError(
        503,
        'AI_PROVIDER_UNAVAILABLE',
        'El proveedor narrativo no esta configurado',
      );
    }

    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: this.model,
        messages: prompt?.messages || [],
        temperature: 0.8,
        max_tokens: this.maxTokens,
        response_format: {
          type: 'json_object',
        },
      }),
    });

    if (!response.ok) {
      throw createHttpError(
        502,
        'AI_PROVIDER_UNAVAILABLE',
        'No se pudo generar la historia',
      );
    }

    const payload = await response.json();
    const content = payload?.choices?.[0]?.message?.content;
    return extractNarrativePayload(content);
  }
}
