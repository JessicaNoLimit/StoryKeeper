import { Link } from 'react-router-dom';
import { useBackendHealth } from '../features/health/useBackendHealth.js';
import { StatusCard } from '../components/StatusCard.jsx';

export function LandingPage() {
  const healthQuery = useBackendHealth();

  return (
    <section className="mx-auto flex min-h-[80vh] w-full max-w-5xl flex-col justify-center gap-8 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:gap-10 lg:px-8">
      <div className="max-w-2xl space-y-6">
        <p className="text-xs font-semibold uppercase tracking-[0.45em] text-amber-300">
          Diario Narrativo
        </p>
        <div className="space-y-4">
          <h1 className="max-w-xl text-4xl font-semibold leading-tight text-white sm:text-5xl">
            Tu historia privada, protegida y lista para continuar.
          </h1>
          <p className="max-w-xl text-base leading-7 text-slate-300">
            En esta fase puedes crear tu cuenta, entrar, recuperar el acceso y
            consultar tu perfil básico con una sesión gestionada por Supabase.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            to="/register"
            className="inline-flex items-center justify-center rounded-2xl bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
          >
            Crear cuenta
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center justify-center rounded-2xl border border-slate-700 bg-slate-950/60 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-slate-500 hover:bg-slate-900"
          >
            Entrar
          </Link>
        </div>
      </div>

      <div className="w-full max-w-md space-y-4">
        <StatusCard
          title="Estado técnico"
          description={
            healthQuery.isSuccess
              ? 'Backend disponible'
              : healthQuery.isError
                ? 'Backend no disponible'
                : 'Comprobando conexión...'
          }
          tone={
            healthQuery.isSuccess
              ? 'success'
              : healthQuery.isError
                ? 'danger'
                : 'neutral'
          }
        >
          <p className="text-sm text-slate-300">
            La zona privada y los formularios usan la API centralizada del
            proyecto.
          </p>
        </StatusCard>

        <div className="rounded-3xl border border-slate-800 bg-slate-950/60 p-6 text-sm leading-6 text-slate-300 shadow-2xl shadow-slate-950/30">
          <p className="font-semibold text-slate-100">Lo que ya está listo</p>
          <ul className="mt-3 space-y-2">
            <li>Registro con nombre, correo y contraseña.</li>
            <li>Inicio y cierre de sesión con Supabase Auth.</li>
            <li>Recuperación y restablecimiento de contraseña.</li>
            <li>Perfil básico con nombre y correo.</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
