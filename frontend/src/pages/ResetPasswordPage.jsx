import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useTechnicalForm } from '../hooks/useTechnicalForm.js';
import { FormField } from '../components/forms/FormField.jsx';
import {
  getFriendlyAuthError,
  getPasswordHelpMessage,
} from '../utils/auth-errors.js';
import { LoadingScreen } from '../components/LoadingScreen.jsx';

function getResetStatus(session, isRecoveryMode) {
  if (isRecoveryMode && session) {
    return 'valid';
  }

  if (!session && isRecoveryMode) {
    return 'expired';
  }

  return 'invalid';
}

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const {
    session,
    isLoading,
    isRecoveryMode,
    updatePassword,
    isAuthenticated,
  } = useAuth();
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [linkStatus, setLinkStatus] = useState('checking');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useTechnicalForm({
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  const passwordValue = watch('password');

  useEffect(() => {
    if (isLoading) {
      return;
    }

    setLinkStatus(getResetStatus(session, isRecoveryMode));
  }, [isLoading, isRecoveryMode, session]);

  const onSubmit = async (values) => {
    setSubmitError('');
    setSuccessMessage('');
    setIsSubmitting(true);

    try {
      await updatePassword(values.password);
      setSuccessMessage('Tu contraseña se ha actualizado.');

      if (isAuthenticated) {
        navigate('/app/profile', { replace: true });
      } else {
        navigate('/login', { replace: true });
      }
    } catch (error) {
      setSubmitError(
        getFriendlyAuthError(
          error,
          'No hemos podido actualizar la contraseña. Inténtalo otra vez.',
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading || linkStatus === 'checking') {
    return (
      <LoadingScreen
        title="Comprobando el enlace"
        description="Estamos validando la recuperación de contraseña."
      />
    );
  }

  if (linkStatus !== 'valid') {
    return (
      <section className="mx-auto flex min-h-[80vh] w-full max-w-2xl items-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="w-full rounded-3xl border border-slate-800 bg-slate-950/75 p-6 text-center shadow-2xl shadow-slate-950/40 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.4em] text-amber-300">
            Recuperación
          </p>
          <h1 className="mt-3 text-3xl font-semibold text-white">
            Enlace no válido
          </h1>
          <p className="mt-4 text-sm leading-6 text-slate-300">
            {linkStatus === 'expired'
              ? 'Ese enlace ya no está disponible o ha caducado.'
              : 'No hemos podido reconocer este enlace de recuperación.'}
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/forgot-password"
              className="inline-flex items-center justify-center rounded-2xl bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
            >
              Pedir otro enlace
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center justify-center rounded-2xl border border-slate-700 bg-slate-950/60 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-slate-500 hover:bg-slate-900"
            >
              Volver al inicio de sesión
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto flex min-h-[80vh] w-full max-w-2xl items-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="w-full rounded-3xl border border-slate-800 bg-slate-950/75 p-6 shadow-2xl shadow-slate-950/40 sm:p-8">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.4em] text-amber-300">
            Recuperación
          </p>
          <h1 className="text-3xl font-semibold text-white">
            Crea una nueva contraseña
          </h1>
          <p className="max-w-xl text-sm leading-6 text-slate-300">
            El enlace es válido. Elige una contraseña nueva para seguir.
          </p>
        </div>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit(onSubmit)}>
          <FormField
            id="password"
            type="password"
            label="Nueva contraseña"
            autoComplete="new-password"
            placeholder="Tu nueva contraseña"
            error={errors.password?.message}
            helpText={getPasswordHelpMessage()}
            {...register('password', {
              required: 'Escribe una contraseña.',
              minLength: {
                value: 8,
                message: 'Usa al menos 8 caracteres.',
              },
              validate: (value) => {
                if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) {
                  return 'Incluye al menos una letra y un número.';
                }

                return true;
              },
            })}
          />

          <FormField
            id="confirmPassword"
            type="password"
            label="Confirmar contraseña"
            autoComplete="new-password"
            placeholder="Repite la nueva contraseña"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword', {
              required: 'Confirma tu contraseña.',
              validate: (value) =>
                value === passwordValue || 'Las contraseñas no coinciden.',
            })}
          />

          {submitError ? (
            <p className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              {submitError}
            </p>
          ) : null}

          {successMessage ? (
            <p className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
              {successMessage}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full items-center justify-center rounded-2xl bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting
              ? 'Actualizando contraseña...'
              : 'Actualizar contraseña'}
          </button>
        </form>
      </div>
    </section>
  );
}
