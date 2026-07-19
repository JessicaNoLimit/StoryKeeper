import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTechnicalForm } from '../../hooks/useTechnicalForm.js';
import { useJournalDeleteEntryMutation } from '../../features/journal/useJournalDeleteEntryMutation.js';
import { useJournalEntryQuery } from '../../features/journal/useJournalEntryQuery.js';
import { useJournalUpdateEntryMutation } from '../../features/journal/useJournalUpdateEntryMutation.js';
import { JournalSection } from '../../components/journal/JournalSection.jsx';
import { JournalEntryFields } from '../../components/journal/JournalEntryFields.jsx';
import { JournalEmptyState } from '../../components/journal/JournalEmptyState.jsx';
import { JournalConfirmDialog } from '../../components/journal/JournalConfirmDialog.jsx';
import { JournalNarrativeCard } from '../../components/journal/JournalNarrativeCard.jsx';
import { LoadingScreen } from '../../components/LoadingScreen.jsx';
import {
  formatDiaryDateLabel,
  formatDiaryTime,
} from '../../utils/journal-dates.js';
import { useAuth } from '../../contexts/AuthContext.jsx';

function mapEntryToForm(entry) {
  return {
    title: entry?.title || '',
    content: entry?.content || '',
    entry_date: entry?.entry_date || '',
  };
}

export function JournalEntryPage() {
  const { id: entryId } = useParams();
  const { profile, isLoading: isAuthLoading } = useAuth();
  const navigate = useNavigate();
  const entryQuery = useJournalEntryQuery(entryId);
  const updateMutation = useJournalUpdateEntryMutation();
  const deleteMutation = useJournalDeleteEntryMutation();
  const [submitError, setSubmitError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const locale = profile?.locale || 'es-ES';

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useTechnicalForm({
    defaultValues: mapEntryToForm(null),
  });

  useEffect(() => {
    if (entryQuery.data) {
      reset(mapEntryToForm(entryQuery.data));
    }
  }, [entryQuery.data, reset]);

  if (isAuthLoading || entryQuery.isLoading) {
    return (
      <LoadingScreen
        title="Abriendo la entrada"
        description="Estamos leyendo tu entrada para mostrarla y permitirte editarla."
      />
    );
  }

  if (entryQuery.error || !entryQuery.data) {
    return (
      <section className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <JournalEmptyState
          title="No hemos encontrado esta entrada."
          description="Es posible que la entrada se haya eliminado o que no te pertenezca. Puedes volver a tu biblioteca o escribir una nueva entrada."
          actionLabel="Volver a la biblioteca"
          actionTo="/app/journal"
          secondaryActionLabel="Escribir una entrada"
          secondaryActionTo="/app/journal/new"
        />
      </section>
    );
  }

  const entry = entryQuery.data;

  const onSubmit = async (values) => {
    setSubmitError('');

    try {
      const updatedEntry = await updateMutation.mutateAsync({
        entryId,
        entryData: {
          title: values.title?.trim() || null,
          content: values.content.trim(),
          entry_date: values.entry_date,
        },
      });

      navigate(`/app/day/${updatedEntry.entry_date}`, {
        replace: true,
        state: {
          flashMessage: 'La entrada se ha actualizado.',
        },
      });
    } catch (error) {
      setSubmitError(
        error?.message ||
          'No hemos podido guardar los cambios. Int\u00e9ntalo otra vez.',
      );
    }
  };

  const handleDelete = async () => {
    try {
      await deleteMutation.mutateAsync(entry.id);
      navigate(`/app/day/${entry.entry_date}`, {
        replace: true,
        state: {
          flashMessage: 'La entrada se ha eliminado.',
        },
      });
    } catch (error) {
      setSubmitError(
        error?.message ||
          'No hemos podido eliminar la entrada. Int\u00e9ntalo otra vez.',
      );
    } finally {
      setConfirmDelete(false);
    }
  };

  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      {confirmDelete ? (
        <JournalConfirmDialog
          title="Eliminar entrada"
          description="Esta acci\u00f3n eliminar\u00e1 la entrada de forma permanente. La historia del d\u00eda se actualizar\u00e1 al instante."
          confirmLabel="Eliminar"
          onConfirm={handleDelete}
          onCancel={() => setConfirmDelete(false)}
        />
      ) : null}

      <JournalSection
        eyebrow="Entrada"
        title={entry.title || 'Entrada sin t\u00edtulo'}
        description={formatDiaryDateLabel(entry.entry_date, locale)}
        actions={
          <>
            <Link
              to={`/app/day/${entry.entry_date}`}
              className="inline-flex items-center justify-center rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-sm font-semibold text-slate-100 transition hover:border-slate-500 hover:bg-slate-900"
            >
              Historia del d\u00eda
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
          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
            <JournalEntryFields
              register={register}
              errors={errors}
              contentHelpText="Puedes corregir el t\u00edtulo, el contenido y la fecha l\u00f3gica de esta entrada."
            />

            {submitError ? (
              <p
                className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
                role="alert"
              >
                {submitError}
              </p>
            ) : null}

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center justify-center rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-100 transition hover:bg-rose-500/20"
              >
                Eliminar entrada
              </button>
              <button
                type="submit"
                disabled={isSubmitting || updateMutation.isPending}
                className="inline-flex items-center justify-center rounded-2xl bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting || updateMutation.isPending
                  ? 'Guardando cambios...'
                  : 'Guardar cambios'}
              </button>
            </div>
          </form>

          <aside className="space-y-4">
            <div className="rounded-[1.75rem] border border-slate-800 bg-slate-950/75 p-5 text-sm leading-6 text-slate-300">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-slate-400">
                Hora de creaci\u00f3n
              </p>
              <p className="mt-3 text-xl font-semibold text-white">
                {formatDiaryTime(entry.created_at, locale) || 'Sin hora'}
              </p>
            </div>
            <div className="rounded-[1.75rem] border border-slate-800 bg-slate-950/75 p-5 text-sm leading-6 text-slate-300">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-slate-400">
                Actualizada
              </p>
              <p className="mt-3 text-xl font-semibold text-white">
                {formatDiaryTime(entry.updated_at, locale) || 'Sin hora'}
              </p>
            </div>
            <div className="rounded-[1.75rem] border border-slate-800 bg-slate-950/75 p-5 text-sm leading-6 text-slate-300">
              <p className="font-semibold text-white">Privacidad</p>
              <p className="mt-2">
                Esta entrada original se conserva intacta. La historia narrativa
                se guarda aparte como una escena independiente.
              </p>
            </div>
            <JournalNarrativeCard entry={entry} locale={locale} />
          </aside>
        </div>
      </JournalSection>
    </section>
  );
}
