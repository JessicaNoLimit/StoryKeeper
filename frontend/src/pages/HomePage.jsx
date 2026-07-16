import { useEffect } from 'react';
import { StatusCard } from '../components/StatusCard.jsx';
import { useBackendHealth } from '../features/health/useBackendHealth.js';
import { useAppStore } from '../stores/useAppStore.js';

export function HomePage() {
  const setBackendState = useAppStore((state) => state.setBackendState);
  const healthQuery = useBackendHealth();

  useEffect(() => {
    if (healthQuery.isSuccess) {
      setBackendState('connected');
    }

    if (healthQuery.isError) {
      setBackendState('disconnected');
    }
  }, [healthQuery.isSuccess, healthQuery.isError, setBackendState]);

  const statusLabel = healthQuery.isSuccess
    ? 'Backend conectado'
    : healthQuery.isError
      ? 'Backend no disponible'
      : 'Comprobando backend...';

  return (
    <section className="space-y-6 rounded-3xl border border-slate-800 bg-slate-900/70 p-8 shadow-2xl shadow-slate-950/40">
      <div className="space-y-3">
        <p className="text-sm uppercase tracking-[0.35em] text-amber-300">
          StoryKeeper
        </p>
        <h1 className="text-4xl font-semibold text-white">
          Frontend preparado correctamente
        </h1>
        <p className="max-w-xl text-base leading-7 text-slate-300">
          Base técnica inicial lista para desarrollar la aplicación con React,
          Vite, router, query, estado local y comunicación con el backend.
        </p>
      </div>

      <StatusCard
        title="Estado técnico"
        description={statusLabel}
        tone={
          healthQuery.isSuccess
            ? 'success'
            : healthQuery.isError
              ? 'danger'
              : 'neutral'
        }
      >
        {healthQuery.isError ? (
          <p className="text-sm text-rose-300">
            No se pudo leer GET /api/v1/health desde la URL configurada.
          </p>
        ) : null}
      </StatusCard>
    </section>
  );
}
