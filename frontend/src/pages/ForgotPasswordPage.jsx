import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useTechnicalForm } from '../hooks/useTechnicalForm.js';
import { FormField } from '../components/forms/FormField.jsx';
import { getFriendlyAuthError } from '../utils/auth-errors.js';
import { LoadingScreen } from '../components/LoadingScreen.jsx';

export function ForgotPasswordPage() {
  const { requestPasswordReset, isAuthenticated, isLoading } = useAuth();
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sentMessage, setSentMessage] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useTechnicalForm({
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = async (values) => {
    setSubmitError('');
    setSentMessage('');
    setIsSubmitting(true);

    try {
      await requestPasswordReset(values.email.trim());
      setSentMessage(
        'Si existe una cuenta asociada, recibirás un enlace para continuar.',
      );
    } catch (error) {
      setSubmitError(
        getFriendlyAuthError(
          error,
          'No hemos podido enviar el enlace ahora mismo. Inténtalo otra vez.',
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <LoadingScreen
        title="Preparando recuperación"
        description="Estamos comprobando tu sesión antes de mostrar el formulario."
      />
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/app/journal" replace />;
  }

  return (
    <section className="mx-auto flex min-h-[80vh] w-full max-w-2xl items-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="w-full rounded-3xl border border-slate-800 bg-slate-950/75 p-6 shadow-2xl shadow-slate-950/40 sm:p-8">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.4em] text-amber-300">
            Recuperación
          </p>
          <h1 className="text-3xl font-semibold text-white">
            Recupera tu acceso
          </h1>
          <p className="max-w-xl text-sm leading-6 text-slate-300">
            Te enviaremos un enlace para continuar sin decirte si el correo
            existe.
          </p>
        </div>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit(onSubmit)}>
          <FormField
            id="email"
            type="email"
            label="Correo electrónico"
            autoComplete="email"
            placeholder="tu@correo.com"
            error={errors.email?.message}
            {...register('email', {
              required: 'Escribe tu correo.',
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: 'Escribe un correo válido.',
              },
            })}
          />

          {submitError ? (
            <p className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              {submitError}
            </p>
          ) : null}

          {sentMessage ? (
            <p className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
              {sentMessage}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full items-center justify-center rounded-2xl bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Enviando enlace...' : 'Enviar enlace'}
          </button>
        </form>

        <div className="mt-6 flex flex-col gap-3 text-sm text-slate-300 sm:flex-row sm:items-center sm:justify-between">
          <Link to="/login" className="hover:text-amber-300">
            Volver al inicio de sesión
          </Link>
          <Link to="/" className="hover:text-amber-300">
            Volver al inicio
          </Link>
        </div>
      </div>
    </section>
  );
}
