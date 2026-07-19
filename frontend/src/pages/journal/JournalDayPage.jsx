import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { JournalSection } from '../../components/journal/JournalSection.jsx';
import { JournalEmptyState } from '../../components/journal/JournalEmptyState.jsx';
import { JournalEntryCard } from '../../components/journal/JournalEntryCard.jsx';
import { JournalNarrativeCard } from '../../components/journal/JournalNarrativeCard.jsx';
import { JournalConfirmDialog } from '../../components/journal/JournalConfirmDialog.jsx';
import { LoadingScreen } from '../../components/LoadingScreen.jsx';
import { useDailyStoryQuery } from '../../features/journal/useDailyStoryQuery.js';
import { useJournalDeleteEntryMutation } from '../../features/journal/useJournalDeleteEntryMutation.js';
import {
  formatDiaryDateLabel,
  formatDiaryTime,
  isDiaryDateString,
} from '../../utils/journal-dates.js';
import { useAuth } from '../../contexts/AuthContext.jsx';

function getFlashMessage(location) {
  return location.state?.flashMessage || '';
}

export function JournalDayPage() {
  const { date } = useParams();
  const { profile, isLoading: isAuthLoading } = useAuth();
  const location = useLocation();
  const [message, setMessage] = useState(getFlashMessage(location));
  const [entryToDelete, setEntryToDelete] = useState(null);
  const dayQuery = useDailyStoryQuery(date, isDiaryDateString(date));
  const deleteMutation = useJournalDeleteEntryMutation();
  const locale = profile?.locale || 'es-ES';

  if (isAuthLoading || (isDiaryDateString(date) && dayQuery.isLoading)) {
    return (
      <LoadingScreen
        title="Reuniendo la historia del d\u00eda"
        description="Estamos leyendo las entradas de esta fecha en orden cronol\u00f3gico."
      />
    );
  }

  if (!isDiaryDateString(date)) {
    return (
      <section className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <JournalEmptyState
          title="La fecha no es v\u00e1lida."
          description="Comprueba el enlace o vuelve al calendario para seleccionar un d\u00eda real de tu diario."
          actionLabel="Abrir el calendario"
          actionTo="/app/calendar"
          secondaryActionLabel="Volver a la biblioteca"
          secondaryActionTo="/app/journal"
        />
      </section>
    );
  }

  const story = dayQuery.data;
  const entries = story?.entries ?? [];

  const handleDelete = async () => {
    if (!entryToDelete) {
      return;
    }

    try {
      await deleteMutation.mutateAsync(entryToDelete.id);
      setMessage('La entrada se ha eliminado.');
      setEntryToDelete(null);
    } catch (error) {
      setMessage(error?.message || 'No hemos podido eliminar la entrada.');
    }
  };

  if (dayQuery.error && !story) {
    return (
      <section className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <JournalEmptyState
          title="No hemos podido abrir esta historia."
          description="Vuelve a intentarlo o regresa a la biblioteca."
          actionLabel="Volver a la biblioteca"
          actionTo="/app/journal"
          secondaryActionLabel="Abrir el calendario"
          secondaryActionTo="/app/calendar"
        />
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {entryToDelete ? (
        <JournalConfirmDialog
          title="Eliminar entrada"
          description="La entrada desaparecer\u00e1 de esta historia del d\u00eda y de la biblioteca."
          confirmLabel="Eliminar"
          onConfirm={handleDelete}
          onCancel={() => setEntryToDelete(null)}
        />
      ) : null}

      {message ? (
        <div className="mb-6 rounded-3xl border border-emerald-500/25 bg-emerald-500/10 px-5 py-4 text-sm leading-6 text-emerald-100">
          {message}
        </div>
      ) : null}

      <JournalSection
        eyebrow="Historia del d\u00eda"
        title={formatDiaryDateLabel(date, locale)}
        description={
          entries.length > 0
            ? 'Las entradas aparecen exactamente en el orden en que fueron escritas y, debajo de cada una, su escena narrativa cuando ya existe.'
            : 'A\u00fan no has escrito nada este d\u00eda.'
        }
        actions={
          <>
            <Link
              to={`/app/journal/new?date=${date}`}
              className="inline-flex items-center justify-center rounded-2xl bg-amber-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
            >
              Escribir una entrada
            </Link>
            <Link
              to="/app/calendar"
              className="inline-flex items-center justify-center rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-sm font-semibold text-slate-100 transition hover:border-slate-500 hover:bg-slate-900"
            >
              Calendario
            </Link>
          </>
        }
      >
        {entries.length > 0 ? (
          <div className="space-y-4">
            <div className="rounded-[1.75rem] border border-slate-800 bg-slate-950/55 p-4 text-sm text-slate-300">
              <span className="font-semibold text-white">
                {story.entries_count}
              </span>{' '}
              entrada
              {story.entries_count === 1 ? '' : 's'} registradas este d\u00eda.
            </div>

            {entries.map((entry) => (
              <div key={entry.id} className="space-y-4">
                <JournalEntryCard
                  entry={entry}
                  locale={locale}
                  fullContent
                  showDefaultLinks={false}
                  actions={
                    <>
                      <Link
                        to={`/app/journal/${entry.id}`}
                        className="inline-flex items-center justify-center rounded-2xl bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
                      >
                        Editar
                      </Link>
                      <button
                        type="button"
                        onClick={() => setEntryToDelete(entry)}
                        className="inline-flex items-center justify-center rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-sm font-semibold text-rose-100 transition hover:bg-rose-500/20"
                      >
                        Eliminar
                      </button>
                    </>
                  }
                />
                <JournalNarrativeCard entry={entry} locale={locale} />
              </div>
            ))}
          </div>
        ) : (
          <JournalEmptyState
            title="A\u00fan no has escrito nada este d\u00eda."
            description="Si quieres, puedes abrir una entrada nueva para esta fecha y empezar a construir tu historia del d\u00eda."
            actionLabel="Escribir una entrada"
            actionTo={`/app/journal/new?date=${date}`}
            secondaryActionLabel="Volver a la biblioteca"
            secondaryActionTo="/app/journal"
          />
        )}

        {entries.length > 0 ? (
          <div className="mt-6 rounded-[1.75rem] border border-slate-800 bg-slate-950/55 p-4 text-sm text-slate-300">
            <p className="font-semibold text-white">Orden cronol\u00f3gico</p>
            <p className="mt-2">
              Primera entrada:{' '}
              {entries[0] ? formatDiaryTime(entries[0].created_at, locale) : ''}
            </p>
            <p className="mt-1">
              \u00daltima entrada:{' '}
              {entries.at(-1)
                ? formatDiaryTime(entries.at(-1).created_at, locale)
                : ''}
            </p>
          </div>
        ) : null}
      </JournalSection>
    </section>
  );
}
