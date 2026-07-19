import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useTechnicalForm } from '../../hooks/useTechnicalForm.js';
import { useJournalCreateEntryMutation } from '../../features/journal/useJournalCreateEntryMutation.js';
import { JournalSection } from '../../components/journal/JournalSection.jsx';
import { JournalEntryFields } from '../../components/journal/JournalEntryFields.jsx';
import { LoadingScreen } from '../../components/LoadingScreen.jsx';
import {
  getTodayDateValue,
  isDiaryDateString,
} from '../../utils/journal-dates.js';
import { useAuth } from '../../contexts/AuthContext.jsx';

function getInitialDate(searchDate) {
  return isDiaryDateString(searchDate) ? searchDate : getTodayDateValue();
}

export function JournalNewEntryPage() {
  const { isLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialDate = getInitialDate(searchParams.get('date'));
  const createMutation = useJournalCreateEntryMutation();
  const [submitError, setSubmitError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useTechnicalForm({
    defaultValues: {
      title: '',
      content: '',
      entry_date: initialDate,
    },
  });

  useEffect(() => {
    reset({
      title: '',
      content: '',
      entry_date: initialDate,
    });
  }, [initialDate, reset]);

  const onSubmit = async (values) => {
    setSubmitError('');

    try {
      const entry = await createMutation.mutateAsync({
        title: values.title?.trim() || null,
        content: values.content.trim(),
        entry_date: values.entry_date,
      });

      const flashMessage =
        entry?.narrative_status === 'failed'
          ? 'Tu entrada se ha guardado correctamente, pero la historia no pudo generarse.'
          : entry?.narrative_status === 'processing'
            ? 'Tu entrada se ha guardado correctamente y la historia se está generando.'
            : 'Tu entrada se ha guardado correctamente y la historia ya está disponible.';

      navigate(`/app/day/${entry.entry_date}`, {
        replace: true,
        state: { flashMessage },
      });
    } catch (error) {
      setSubmitError(
        error?.message ||
          'No hemos podido guardar la entrada. Int\u00e9ntalo otra vez.',
      );
    }
  };

  if (isLoading) {
    return (
      <LoadingScreen
        title="Preparando la escritura"
        description="Estamos comprobando tu sesi\u00f3n antes de abrir la nueva entrada."
      />
    );
  }

  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <JournalSection
        eyebrow="Nueva entrada"
        title="Escribir una entrada"
        description="La página está pensada para escribir con calma. La fecha pertenece a tu diario y el contenido quedará guardado tal y como lo escribas."
        actions={
          <>
            <Link
              to="/app/journal"
              className="inline-flex items-center justify-center rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-sm font-semibold text-slate-100 transition hover:border-slate-500 hover:bg-slate-900"
            >
              Biblioteca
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
        <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
          <JournalEntryFields
            register={register}
            errors={errors}
            contentPlaceholder="Hoy he..."
            contentHelpText="Escribe la escena de hoy, un fragmento o varias líneas. Puedes volver a leerlo después en tu biblioteca."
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
            <Link
              to="/app/journal"
              className="inline-flex items-center justify-center rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-sm font-semibold text-slate-100 transition hover:border-slate-500 hover:bg-slate-900"
            >
              Cancelar
            </Link>
            <button
              type="submit"
              disabled={isSubmitting || createMutation.isPending}
              className="inline-flex items-center justify-center rounded-2xl bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting || createMutation.isPending
                ? 'Guardando entrada...'
                : 'Guardar entrada'}
            </button>
          </div>
        </form>
      </JournalSection>
    </section>
  );
}
