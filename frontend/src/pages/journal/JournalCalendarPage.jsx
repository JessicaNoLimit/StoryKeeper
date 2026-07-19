import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { JournalSection } from '../../components/journal/JournalSection.jsx';
import { LoadingScreen } from '../../components/LoadingScreen.jsx';
import { useJournalCalendarDaysQuery } from '../../features/journal/useJournalCalendarDaysQuery.js';
import {
  buildMonthGrid,
  formatDiaryMonthLabel,
  getTodayDateValue,
} from '../../utils/journal-dates.js';
import { useAuth } from '../../contexts/AuthContext.jsx';

export function JournalCalendarPage() {
  const { profile, isLoading: isAuthLoading } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const now = new Date();
  const parsedYear = Number(searchParams.get('year'));
  const parsedMonth = Number(searchParams.get('month'));
  const year = Number.isFinite(parsedYear) ? parsedYear : now.getUTCFullYear();
  const month = Number.isFinite(parsedMonth)
    ? parsedMonth
    : now.getUTCMonth() + 1;
  const calendarQuery = useJournalCalendarDaysQuery({ year, month }, true);
  const locale = profile?.locale || 'es-ES';

  if (isAuthLoading || calendarQuery.isLoading) {
    return (
      <LoadingScreen
        title="Abriendo el calendario"
        description="Estamos marcando los d\u00edas con actividad en tu diario."
      />
    );
  }

  const activityDays = calendarQuery.data?.days ?? [];
  const grid = buildMonthGrid(year, month, activityDays);
  const monthLabel = formatDiaryMonthLabel(year, month, locale);

  const updateMonth = (delta) => {
    const nextDate = new Date(Date.UTC(year, month - 1 + delta, 1));
    setSearchParams({
      year: String(nextDate.getUTCFullYear()),
      month: String(nextDate.getUTCMonth() + 1),
    });
  };

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <JournalSection
        eyebrow="Calendario"
        title="Calendario del diario"
        description="Selecciona un d\u00eda con actividad para abrir su Historia del d\u00eda. Los d\u00edas con entradas aparecen resaltados."
        actions={
          <>
            <Link
              to="/app/journal/new"
              className="inline-flex items-center justify-center rounded-2xl bg-amber-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
            >
              Escribir entrada
            </Link>
            <Link
              to="/app/journal"
              className="inline-flex items-center justify-center rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-sm font-semibold text-slate-100 transition hover:border-slate-500 hover:bg-slate-900"
            >
              Biblioteca
            </Link>
          </>
        }
      >
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="rounded-[1.75rem] border border-slate-800 bg-slate-950/55 p-4">
            <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <button
                type="button"
                onClick={() => updateMonth(-1)}
                className="rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:border-slate-500 hover:bg-slate-900"
              >
                Mes anterior
              </button>
              <h2 className="text-lg font-semibold text-white">{monthLabel}</h2>
              <button
                type="button"
                onClick={() => updateMonth(1)}
                className="rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:border-slate-500 hover:bg-slate-900"
              >
                Mes siguiente
              </button>
            </div>

            <div className="mt-4 grid grid-cols-7 gap-2 text-center text-xs uppercase tracking-[0.28em] text-slate-400">
              {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((day) => (
                <div key={day} className="py-2">
                  {day}
                </div>
              ))}
            </div>

            <div className="mt-2 grid grid-cols-7 gap-2">
              {grid.map((cell) => {
                const active = cell.hasEntries;
                const today = cell.date === getTodayDateValue();

                return (
                  <button
                    key={cell.date}
                    type="button"
                    onClick={() => {
                      if (cell.isCurrentMonth && active) {
                        navigate(`/app/day/${cell.date}`);
                      }
                    }}
                    className={`min-h-24 rounded-2xl border p-3 text-left transition ${
                      cell.isCurrentMonth
                        ? 'border-slate-800 bg-slate-950/70 text-white'
                        : 'border-slate-900 bg-slate-950/35 text-slate-500'
                    } ${
                      active
                        ? 'hover:border-amber-400/40 hover:bg-slate-900'
                        : ''
                    } ${
                      today
                        ? 'ring-2 ring-amber-400/40 ring-offset-2 ring-offset-slate-950'
                        : ''
                    }`}
                    disabled={!cell.isCurrentMonth || !active}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-semibold">{cell.day}</span>
                      {active ? (
                        <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-emerald-100">
                          {cell.entriesCount}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-4 text-xs leading-5 text-slate-400">
                      {active ? 'Hay entradas' : 'Sin actividad'}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <aside className="space-y-4">
            <div className="rounded-[1.75rem] border border-slate-800 bg-slate-950/75 p-5 text-sm leading-6 text-slate-300">
              <p className="font-semibold text-white">Cómo funciona</p>
              <p className="mt-2">
                Los d\u00edas con actividad se iluminan. Toca uno para abrir su
                Historia del d\u00eda.
              </p>
            </div>

            <div className="rounded-[1.75rem] border border-slate-800 bg-slate-950/75 p-5 text-sm leading-6 text-slate-300">
              <p className="font-semibold text-white">Actividad del mes</p>
              <p className="mt-2 text-2xl font-semibold text-white">
                {activityDays.length}
              </p>
              <p className="mt-1">d\u00edas con entradas.</p>
            </div>

            <div className="rounded-[1.75rem] border border-slate-800 bg-slate-950/75 p-5 text-sm leading-6 text-slate-300">
              <p className="font-semibold text-white">Atajo</p>
              <Link
                to="/app/journal/new"
                className="mt-3 inline-flex rounded-2xl bg-amber-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
              >
                Escribir una entrada
              </Link>
            </div>
          </aside>
        </div>
      </JournalSection>
    </section>
  );
}
