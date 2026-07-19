import { Link } from 'react-router-dom';

export function JournalEmptyState({
  title,
  description,
  actionLabel,
  actionTo,
  actionState,
  secondaryActionLabel,
  secondaryActionTo,
}) {
  return (
    <div className="rounded-[2rem] border border-dashed border-slate-700 bg-slate-950/55 p-8 text-center shadow-2xl shadow-slate-950/25">
      <h2 className="text-2xl font-semibold text-white">{title}</h2>
      <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-300">
        {description}
      </p>
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        {actionLabel && actionTo ? (
          <Link
            to={actionTo}
            state={actionState}
            className="inline-flex items-center justify-center rounded-2xl bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
          >
            {actionLabel}
          </Link>
        ) : null}
        {secondaryActionLabel && secondaryActionTo ? (
          <Link
            to={secondaryActionTo}
            className="inline-flex items-center justify-center rounded-2xl border border-slate-700 bg-slate-950/60 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-slate-500 hover:bg-slate-900"
          >
            {secondaryActionLabel}
          </Link>
        ) : null}
      </div>
    </div>
  );
}
