function cleanText(value) {
  if (typeof value !== 'string') {
    return '';
  }

  return value.trim().replace(/\s+/g, ' ');
}

function buildNarrativeTitle(entry) {
  const title = cleanText(entry?.title);
  if (title) {
    return title.length > 120 ? title.slice(0, 120) : title;
  }

  const content = cleanText(entry?.content);
  if (!content) {
    return `Historia del ${entry?.entry_date ?? 'dia'}`;
  }

  const firstSentence = content.split(/[.!?]/)[0].trim();
  const source = firstSentence || content;
  const words = source.split(/\s+/).slice(0, 8).join(' ');
  return words.length > 3
    ? words
    : `Historia del ${entry?.entry_date ?? 'dia'}`;
}

function describeTone(value) {
  const tone = cleanText(value);
  if (!tone) {
    return 'sereno';
  }

  const map = {
    intimo: 'intimo',
    calido: 'calido',
    reflexivo: 'reflexivo',
    ligero: 'ligero',
    poetico: 'poetico',
  };

  return map[tone] || tone;
}

function describeFantasyLevel(value) {
  const fantasy = cleanText(value);
  if (!fantasy) {
    return 'sutil';
  }

  const map = {
    ninguna: 'muy leve',
    sutil: 'sutil',
    moderada: 'moderada',
  };

  return map[fantasy] || fantasy;
}

function buildNarrativeContent(context) {
  const profile = context?.protagonist ?? {};
  const entry = context?.entry ?? {};
  const protagonist =
    cleanText(profile.protagonist_name) ||
    cleanText(profile.display_name) ||
    'La protagonista';
  const tone = describeTone(profile.narrative_tone);
  const fantasy = describeFantasyLevel(profile.symbolic_fantasy_level);
  const entryContent = cleanText(entry.content);
  const description = cleanText(profile.protagonist_description);
  const descriptionSuffix = description ? `, ${description}` : '';

  const intro = `${protagonist}${descriptionSuffix} atraveso la jornada con un tono ${tone}.`;
  const middle = entryContent
    ? `Lo que dejo escrito en su diario quedo en el centro de la escena: ${entryContent}.`
    : 'La escena quedo sostenida por una presencia callada y fiel a la jornada vivida.';
  const ending = `La fantasia simbolica apenas rozo el borde de lo real, con una presencia ${fantasy} que no altero los hechos, solo los ilumino.`;

  return `${intro} ${middle} ${ending}`;
}

export class LocalNarrativeProvider {
  constructor(options = {}) {
    this.name = options.name || 'local';
    this.model = options.model || 'local-narrative-v1';
  }

  async generateNarrative({ context }) {
    return {
      title: buildNarrativeTitle(context?.entry),
      content: buildNarrativeContent(context),
    };
  }
}
