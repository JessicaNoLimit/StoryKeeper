import { Link, NavLink, useLocation } from 'react-router-dom';

function getNavClass(isActive) {
  return `rounded-full px-4 py-2 text-sm font-semibold transition ${
    isActive
      ? 'bg-amber-400 text-slate-950'
      : 'text-slate-300 hover:bg-slate-900 hover:text-white'
  }`;
}

export function AppLayout({ children }) {
  const location = useLocation();
  const isPrivateArea = location.pathname.startsWith('/app');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top,rgba(251,191,36,0.12),transparent_28%),linear-gradient(180deg,rgba(2,6,23,0.98)_0%,rgba(15,23,42,1)_100%)]" />
      <main className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-5 sm:px-6 lg:px-8">
        {isPrivateArea ? (
          <header className="mb-6 rounded-[2rem] border border-slate-800 bg-slate-950/75 px-5 py-4 shadow-2xl shadow-slate-950/30 backdrop-blur">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-1">
                <Link
                  to="/app/journal"
                  className="text-xl font-semibold tracking-[0.16em] text-white"
                >
                  StoryKeeper
                </Link>
                <p className="text-sm text-slate-400">
                  Tu diario privado, la biblioteca y la historia de cada
                  d\u00eda.
                </p>
              </div>

              <nav className="flex flex-wrap gap-2">
                <NavLink
                  to="/app/journal"
                  end
                  className={({ isActive }) => getNavClass(isActive)}
                >
                  Biblioteca
                </NavLink>
                <NavLink
                  to="/app/calendar"
                  className={({ isActive }) => getNavClass(isActive)}
                >
                  Calendario
                </NavLink>
                <NavLink
                  to="/app/journal/new"
                  className={({ isActive }) => getNavClass(isActive)}
                >
                  Escribir
                </NavLink>
                <NavLink
                  to="/app/profile"
                  className={({ isActive }) => getNavClass(isActive)}
                >
                  Perfil
                </NavLink>
              </nav>
            </div>
          </header>
        ) : null}

        <div className="relative flex min-h-0 flex-1 flex-col">{children}</div>
      </main>
    </div>
  );
}
