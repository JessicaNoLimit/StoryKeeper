export function LoadingScreen({
  title = 'Cargando...',
  description = 'Estamos preparando tu sesión.',
}) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-6 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-slate-800 bg-slate-950/70 p-8 text-center shadow-2xl shadow-slate-950/40">
        <div className="mx-auto mb-6 h-12 w-12 animate-pulse rounded-full border border-amber-400/30 bg-amber-400/10" />
        <h1 className="text-2xl font-semibold text-white">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-slate-300">{description}</p>
      </div>
    </div>
  );
}
