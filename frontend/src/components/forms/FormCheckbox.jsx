export function FormCheckbox({ id, label, error, ...props }) {
  return (
    <div className="space-y-2">
      <label
        className="flex items-start gap-3 text-sm text-slate-200"
        htmlFor={id}
      >
        <input
          id={id}
          type="checkbox"
          aria-invalid={Boolean(error)}
          className="mt-1 h-4 w-4 rounded border-slate-600 bg-slate-950 text-amber-400 focus:ring-amber-400/20"
          {...props}
        />
        <span>{label}</span>
      </label>
      {error ? <p className="text-sm text-rose-300">{error}</p> : null}
    </div>
  );
}
