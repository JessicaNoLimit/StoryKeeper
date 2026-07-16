export function StatusCard({ title, description, tone = 'neutral', children }) {
  const toneClasses =
    tone === 'success'
      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-100'
      : tone === 'danger'
        ? 'border-rose-500/30 bg-rose-500/10 text-rose-100'
        : 'border-slate-700 bg-slate-950/80 text-slate-100';

  return (
    <div className={`rounded-2xl border p-5 ${toneClasses}`}>
      <p className="text-sm uppercase tracking-[0.3em] text-slate-400">
        {title}
      </p>
      <p className="mt-3 text-2xl font-semibold">{description}</p>
      {children ? <div className="mt-3">{children}</div> : null}
    </div>
  );
}
