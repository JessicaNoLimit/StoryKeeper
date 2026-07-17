import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useProfileQuery } from '../features/profile/useProfileQuery.js';
import { useTechnicalForm } from '../hooks/useTechnicalForm.js';
import { FormField } from '../components/forms/FormField.jsx';
import { LoadingScreen } from '../components/LoadingScreen.jsx';
import { getFriendlyAuthError } from '../utils/auth-errors.js';

export function ProfilePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const {
    profile: authProfile,
    session,
    isLoading,
    signOut,
    saveDisplayName,
    refreshProfile,
  } = useAuth();
  const profileQuery = useProfileQuery(Boolean(session));
  const [submitError, setSubmitError] = useState('');
  const [submitMessage, setSubmitMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const profile = profileQuery.data || authProfile;
  const registrationSuccessMessage = location.state?.registrationSuccess;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useTechnicalForm({
    defaultValues: {
      displayName: profile?.display_name || '',
    },
  });

  useEffect(() => {
    if (profile?.display_name) {
      reset({
        displayName: profile.display_name,
      });
    }
  }, [profile?.display_name, reset]);

  useEffect(() => {
    if (!profile && session) {
      void refreshProfile();
    }
  }, [profile, refreshProfile, session]);

  const onSubmit = async (values) => {
    setSubmitError('');
    setSubmitMessage('');
    setIsSubmitting(true);

    try {
      const updatedProfile = await saveDisplayName(values.displayName.trim());
      queryClient.setQueryData(['profile'], updatedProfile);
      await profileQuery.refetch();
      setSubmitMessage('Tu nombre se ha guardado.');
    } catch (error) {
      setSubmitError(
        getFriendlyAuthError(
          error,
          'No hemos podido guardar el nombre ahora mismo. Inténtalo otra vez.',
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading || profileQuery.isLoading) {
    return (
      <LoadingScreen
        title="Cargando tu perfil"
        description="Estamos leyendo tu información privada de forma segura."
      />
    );
  }

  return (
    <section className="mx-auto w-full max-w-3xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      {registrationSuccessMessage ? (
        <div
          className="rounded-3xl border border-emerald-500/25 bg-emerald-500/10 px-5 py-4 text-sm leading-6 text-emerald-100 shadow-2xl shadow-slate-950/25"
          role="status"
        >
          {registrationSuccessMessage}
        </div>
      ) : null}

      <div className="rounded-3xl border border-slate-800 bg-slate-950/75 p-6 shadow-2xl shadow-slate-950/40 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.4em] text-amber-300">
              Perfil
            </p>
            <h1 className="text-3xl font-semibold text-white">
              Tu información básica
            </h1>
            <p className="max-w-xl text-sm leading-6 text-slate-300">
              Aquí puedes ver tu nombre, tu correo y el estado de verificación
              de la cuenta.
            </p>
          </div>

          <button
            type="button"
            onClick={async () => {
              await signOut();
              navigate('/login', { replace: true });
            }}
            className="inline-flex items-center justify-center rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-sm font-semibold text-rose-100 transition hover:bg-rose-500/20"
          >
            Cerrar sesión
          </button>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">
              Nombre
            </p>
            <p className="mt-2 text-lg font-semibold text-white">
              {profile?.display_name || 'Sin nombre todavía'}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">
              Correo
            </p>
            <p className="mt-2 break-words text-lg font-semibold text-white">
              {profile?.email || session?.user?.email || ''}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:col-span-2">
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">
              Verificación
            </p>
            <p className="mt-2 text-lg font-semibold text-white">
              {profile?.email_verified
                ? 'Correo verificado'
                : 'Pendiente de verificación'}
            </p>
          </div>
        </div>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit(onSubmit)}>
          <FormField
            id="displayName"
            type="text"
            label="Editar nombre"
            autoComplete="name"
            placeholder="Escribe tu nombre"
            error={errors.displayName?.message}
            {...register('displayName', {
              required: 'Escribe tu nombre.',
              minLength: {
                value: 2,
                message: 'El nombre debe tener al menos 2 caracteres.',
              },
            })}
          />

          {submitError ? (
            <p className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              {submitError}
            </p>
          ) : null}

          {submitMessage ? (
            <p className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
              {submitMessage}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full items-center justify-center rounded-2xl bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Guardando...' : 'Guardar nombre'}
          </button>
        </form>
      </div>
    </section>
  );
}
