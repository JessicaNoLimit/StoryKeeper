export function FormField({
  id,
  label,
  error,
  className = '',
  helpText,
  ...props
}) {
  return (
    <label className={`block space-y-2 ${className}`} htmlFor={id}>
      <span className="text-sm font-medium text-slate-200">{label}</span>
      <input
        id={id}
        className="w-full rounded-2xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 disabled:cursor-not-allowed disabled:opacity-60"
        {...props}
      />
      {helpText ? <p className="text-sm text-slate-400">{helpText}</p> : null}
      {error ? <p className="text-sm text-rose-300">{error}</p> : null}
    </label>
  );
}
