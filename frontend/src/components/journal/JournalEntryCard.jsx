import { Link } from 'react-router-dom';
import {
  formatDiaryDateShort,
  formatDiaryTime,
} from '../../utils/journal-dates.js';

function buildPreview(content) {
  const normalized = content.replace(/\s+/g, ' ').trim();
  if (normalized.length <= 180) {
    return normalized;
  }

  return `${normalized.slice(0, 177)}...`;
}

export function JournalEntryCard({
  entry,
  locale = 'es-ES',
  actions,
  fullContent = false,
  showDefaultLinks = true,
}) {
  return (
    <article className="rounded-[1.75rem] border border-slate-800 bg-slate-950/80 p-5 shadow-lg shadow-slate-950/25 transition hover:border-amber-400/20 hover:bg-slate-950">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.28em] text-slate-400">
            <span>{formatDiaryDateShort(entry.entry_date, locale)}</span>
            <span aria-hidden="true">·</span>
            <span>
              {formatDiaryTime(entry.created_at, locale) || 'Sin hora'}
            </span>
          </div>
          <h3 className="text-xl font-semibold text-white">
            {entry.title || 'Entrada sin título'}
          </h3>
        </div>

        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </div>

      <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-300">
        {fullContent ? entry.content : buildPreview(entry.content)}
      </p>

      {showDefaultLinks ? (
        <div className="mt-5 flex flex-wrap gap-3 text-sm">
          <Link
            to={`/app/journal/${entry.id}`}
            className="inline-flex items-center justify-center rounded-2xl bg-amber-400 px-4 py-2 font-semibold text-slate-950 transition hover:bg-amber-300"
          >
            Abrir entrada
          </Link>
          <Link
            to={`/app/day/${entry.entry_date}`}
            className="inline-flex items-center justify-center rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-2 font-semibold text-slate-100 transition hover:border-slate-500 hover:bg-slate-900"
          >
            Ver historia del d\u00eda
          </Link>
        </div>
      ) : null}
    </article>
  );
}
