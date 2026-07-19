import { useJournalGenerateNarrativeMutation } from '../../features/journal/useJournalGenerateNarrativeMutation.js';
import { useJournalNarrativeQuery } from '../../features/journal/useJournalNarrativeQuery.js';
import { formatDiaryDateShort } from '../../utils/journal-dates.js';

function getNarrativeState(scene, isGenerating) {
  if (isGenerating) {
    return 'processing';
  }

  if (!scene) {
    return 'empty';
  }

  return scene.generation_status;
}

export function JournalNarrativeCard({ entry, locale = 'es-ES' }) {
  const narrativeQuery = useJournalNarrativeQuery(entry?.id);
  const generateMutation = useJournalGenerateNarrativeMutation();
  const scene = narrativeQuery.data;
  const state = getNarrativeState(scene, generateMutation.isPending);
  const isGenerating = state === 'processing';

  const handleGenerate = async () => {
    await generateMutation.mutateAsync(entry.id);
  };

  return (
    <section className="rounded-[1.75rem] border border-amber-400/20 bg-amber-400/5 p-5 shadow-lg shadow-slate-950/20">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-amber-300">
            Tu historia
          </p>
          <h3 className="text-xl font-semibold text-white">
            {entry?.title?.trim() || 'Historia de esta entrada'}
          </h3>
          <p className="text-sm leading-6 text-slate-300">
            La historia narrativa vive aparte del diario original y se construye
            a partir de esta entrada.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {state === 'completed' ? (
            <span className="inline-flex items-center rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-100">
              Historia generada
            </span>
          ) : null}
          {state === 'failed' ? (
            <span className="inline-flex items-center rounded-full border border-rose-500/25 bg-rose-500/10 px-3 py-1 text-xs font-semibold text-rose-100">
              Error de generación
            </span>
          ) : null}
          {state === 'empty' ? (
            <span className="inline-flex items-center rounded-full border border-slate-700 bg-slate-900/80 px-3 py-1 text-xs font-semibold text-slate-200">
              Sin escena todavía
            </span>
          ) : null}
          {state === 'processing' ? (
            <span className="inline-flex items-center rounded-full border border-amber-400/25 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-100">
              Generando historia
            </span>
          ) : null}
        </div>
      </div>

      <div className="mt-5 rounded-[1.5rem] border border-slate-800 bg-slate-950/70 p-4">
        {narrativeQuery.isLoading ? (
          <div className="space-y-3" aria-busy="true">
            <div className="h-4 w-40 rounded-full bg-slate-800/80" />
            <div className="h-4 w-full rounded-full bg-slate-800/60" />
            <div className="h-4 w-5/6 rounded-full bg-slate-800/50" />
          </div>
        ) : null}

        {narrativeQuery.error ? (
          <div className="space-y-3">
            <p className="text-sm leading-6 text-slate-300">
              No hemos podido leer la historia de esta entrada.
            </p>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isGenerating}
              className="inline-flex items-center justify-center rounded-2xl bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isGenerating ? 'Generando...' : 'Reintentar generación'}
            </button>
          </div>
        ) : null}

        {!narrativeQuery.isLoading &&
        !narrativeQuery.error &&
        scene?.generation_status === 'completed' ? (
          <div className="space-y-4">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-amber-200">
                {scene.title || 'Historia generada'}
              </p>
              <p className="text-xs text-slate-400">
                {formatDiaryDateShort(entry.entry_date, locale)}
              </p>
            </div>
            <p className="whitespace-pre-wrap text-sm leading-7 text-slate-200">
              {scene.content}
            </p>
          </div>
        ) : null}

        {!narrativeQuery.isLoading &&
        !narrativeQuery.error &&
        scene?.generation_status === 'failed' ? (
          <div className="space-y-3">
            <p className="text-sm leading-6 text-slate-300">
              La historia se guardó como entrada, pero la generación falló.
              Puedes reintentarlo sin perder tu diario original.
            </p>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isGenerating}
              className="inline-flex items-center justify-center rounded-2xl bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isGenerating ? 'Reintentando...' : 'Reintentar generación'}
            </button>
          </div>
        ) : null}

        {!narrativeQuery.isLoading &&
        !narrativeQuery.error &&
        state === 'empty' ? (
          <div className="space-y-3">
            <p className="text-sm leading-6 text-slate-300">
              Aún no existe una escena narrativa para esta entrada.
            </p>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isGenerating}
              className="inline-flex items-center justify-center rounded-2xl bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isGenerating ? 'Generando...' : 'Generar historia'}
            </button>
          </div>
        ) : null}

        {!narrativeQuery.isLoading &&
        !narrativeQuery.error &&
        scene?.generation_status === 'processing' ? (
          <div className="space-y-3">
            <p className="text-sm leading-6 text-slate-300">
              La historia se está generando ahora mismo. En breve aparecerá
              aquí.
            </p>
            <button
              type="button"
              onClick={handleGenerate}
              disabled
              className="inline-flex items-center justify-center rounded-2xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-semibold text-slate-400"
            >
              Generando...
            </button>
          </div>
        ) : null}

        {generateMutation.isError ? (
          <p className="mt-3 text-sm leading-6 text-rose-200" role="alert">
            No hemos podido iniciar la generación. Vuelve a intentarlo.
          </p>
        ) : null}
      </div>
    </section>
  );
}
