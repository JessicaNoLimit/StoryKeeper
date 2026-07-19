import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { JournalSection } from '../../components/journal/JournalSection.jsx';
import { JournalEmptyState } from '../../components/journal/JournalEmptyState.jsx';
import { JournalEntryCard } from '../../components/journal/JournalEntryCard.jsx';
import { LoadingScreen } from '../../components/LoadingScreen.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useJournalEntriesQuery } from '../../features/journal/useJournalEntriesQuery.js';
import { formatDiaryMonthLabel } from '../../utils/journal-dates.js';

const PAGE_SIZE = 10;

function groupEntriesByDate(entries = []) {
  const groups = [];

  entries.forEach((entry) => {
    const lastGroup = groups[groups.length - 1];
    if (lastGroup && lastGroup.date === entry.entry_date) {
      lastGroup.entries.push(entry);
      return;
    }

    groups.push({
      date: entry.entry_date,
      entries: [entry],
    });
  });

  return groups;
}

export function JournalLibraryPage() {
  const { profile } = useAuth();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const parsedPage = Number(searchParams.get('page'));
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const query = useJournalEntriesQuery(
    {
      page,
      limit: PAGE_SIZE,
    },
    true,
  );
  const locale = profile?.locale || 'es-ES';
  const notice =
    location.state?.flashMessage || location.state?.registrationSuccess || '';

  if (query.isLoading) {
    return (
      <LoadingScreen
        title="Abriendo la biblioteca"
        description="Estamos reuniendo tus entradas para mostrarlas en orden cronol\u00f3gico."
      />
    );
  }

  const entries = query.data?.entries ?? [];
  const pagination = query.data?.pagination ?? {
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    total_pages: 1,
  };
  const groupedEntries = groupEntriesByDate(entries);
  const currentMonthLabel =
    entries[0]?.entry_date &&
    formatDiaryMonthLabel(
      Number(entries[0].entry_date.slice(0, 4)),
      Number(entries[0].entry_date.slice(5, 7)),
      locale,
    );

  const goToPage = (nextPage) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(nextPage));
    setSearchParams(next);
  };

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {notice ? (
        <div className="mb-6 rounded-3xl border border-emerald-500/25 bg-emerald-500/10 px-5 py-4 text-sm leading-6 text-emerald-100">
          {notice}
        </div>
      ) : null}

      <JournalSection
        eyebrow="Biblioteca"
        title="Tu biblioteca de recuerdos"
        description="Aquí se reúnen tus entradas privadas, agrupadas por día y ordenadas por fecha para volver a leer lo que has escrito."
        actions={
          <>
            <Link
              to="/app/calendar"
              className="inline-flex items-center justify-center rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-sm font-semibold text-slate-100 transition hover:border-slate-500 hover:bg-slate-900"
            >
              Calendario
            </Link>
            <Link
              to="/app/journal/new"
              className="inline-flex items-center justify-center rounded-2xl bg-amber-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
            >
              Escribir una entrada
            </Link>
          </>
        }
      >
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="space-y-4">
            {groupedEntries.length > 0 ? (
              groupedEntries.map((group) => (
                <div
                  key={group.date}
                  className="rounded-[1.75rem] border border-slate-800 bg-slate-950/55 p-4"
                >
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold text-white">
                        {new Intl.DateTimeFormat(locale, {
                          weekday: 'long',
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                          timeZone: 'UTC',
                        }).format(new Date(`${group.date}T12:00:00Z`))}
                      </h2>
                      <p className="text-sm text-slate-400">
                        {group.entries.length} entrada
                        {group.entries.length === 1 ? '' : 's'}
                      </p>
                    </div>
                    <Link
                      to={`/app/day/${group.date}`}
                      className="inline-flex items-center justify-center rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:border-slate-500 hover:bg-slate-900"
                    >
                      Abrir historia del d\u00eda
                    </Link>
                  </div>

                  <div className="space-y-4">
                    {group.entries.map((entry) => (
                      <JournalEntryCard
                        key={entry.id}
                        entry={entry}
                        locale={locale}
                      />
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <JournalEmptyState
                title="A\u00fan no has escrito ninguna historia."
                description="Tu biblioteca empezar\u00e1 a llenarse cuando guardes tu primera entrada. Cada d\u00eda podr\u00e1 contener una o varias escenas."
                actionLabel="Escribir una entrada"
                actionTo="/app/journal/new"
                secondaryActionLabel="Abrir el calendario"
                secondaryActionTo="/app/calendar"
              />
            )}
          </div>

          <aside className="space-y-4">
            <div className="rounded-[1.75rem] border border-slate-800 bg-slate-950/75 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-amber-300">
                Estado
              </p>
              <p className="mt-3 text-2xl font-semibold text-white">
                {pagination.total}
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                {pagination.total === 1
                  ? 'entrada guardada en tu biblioteca.'
                  : 'entradas guardadas en tu biblioteca.'}
              </p>
            </div>

            {currentMonthLabel ? (
              <div className="rounded-[1.75rem] border border-slate-800 bg-slate-950/75 p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.35em] text-slate-400">
                  Mes visible
                </p>
                <p className="mt-3 text-xl font-semibold text-white">
                  {currentMonthLabel}
                </p>
              </div>
            ) : null}

            <div className="rounded-[1.75rem] border border-slate-800 bg-slate-950/75 p-5 text-sm leading-6 text-slate-300">
              <p className="font-semibold text-white">Consejo</p>
              <p className="mt-2">
                Usa el calendario para saltar a un d\u00eda concreto y abrir su
                historia completa.
              </p>
            </div>
          </aside>
        </div>

        <div className="mt-6 flex flex-col gap-3 border-t border-slate-800 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-400">
            P\u00e1gina {pagination.page} de {pagination.total_pages}
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => goToPage(pagination.page - 1)}
              className="inline-flex items-center justify-center rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-sm font-semibold text-slate-100 transition hover:border-slate-500 hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Anterior
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.total_pages}
              onClick={() => goToPage(pagination.page + 1)}
              className="inline-flex items-center justify-center rounded-2xl bg-amber-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Siguiente
            </button>
          </div>
        </div>
      </JournalSection>
    </section>
  );
}
