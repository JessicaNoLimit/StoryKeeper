export function JournalSection({
  eyebrow,
  title,
  description,
  actions,
  children,
}) {
  return (
    <section className="rounded-[2rem] border border-slate-800 bg-slate-950/75 p-5 shadow-2xl shadow-slate-950/35 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          {eyebrow ? (
            <p className="text-xs font-semibold uppercase tracking-[0.4em] text-amber-300">
              {eyebrow}
            </p>
          ) : null}
          <div className="space-y-1">
            <h1 className="text-3xl font-semibold text-white">{title}</h1>
            {description ? (
              <p className="max-w-3xl text-sm leading-6 text-slate-300">
                {description}
              </p>
            ) : null}
          </div>
        </div>

        {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
      </div>

      <div className="mt-6">{children}</div>
    </section>
  );
}
