import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useTechnicalForm } from '../hooks/useTechnicalForm.js';
import { FormField } from '../components/forms/FormField.jsx';
import { FormCheckbox } from '../components/forms/FormCheckbox.jsx';
import {
  getFriendlyAuthError,
  getPasswordHelpMessage,
} from '../utils/auth-errors.js';
import { LoadingScreen } from '../components/LoadingScreen.jsx';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn, isAuthenticated, isLoading } = useAuth();
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useTechnicalForm({
    defaultValues: {
      email: '',
      password: '',
      rememberMe: true,
    },
  });

  const onSubmit = async (values) => {
    setSubmitError('');
    setIsSubmitting(true);

    try {
      await signIn({
        email: values.email.trim(),
        password: values.password,
        rememberMe: Boolean(values.rememberMe),
      });

      const redirectTo = location.state?.from?.pathname?.startsWith('/app')
        ? location.state.from.pathname
        : '/app/journal';
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setSubmitError(
        getFriendlyAuthError(
          error,
          'No hemos podido iniciar sesión. Revisa tus datos e inténtalo otra vez.',
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <LoadingScreen
        title="Abriendo tu acceso"
        description="Estamos comprobando si ya tienes una sesión válida."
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
            Acceso
          </p>
          <h1 className="text-3xl font-semibold text-white">
            Vuelve a tu diario
          </h1>
          <p className="max-w-xl text-sm leading-6 text-slate-300">
            Entra con tu correo y tu contraseña para seguir donde lo dejaste.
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

          <FormField
            id="password"
            type="password"
            label="Contraseña"
            autoComplete="current-password"
            placeholder="Tu contraseña"
            error={errors.password?.message}
            helpText={getPasswordHelpMessage()}
            {...register('password', {
              required: 'Escribe tu contraseña.',
              minLength: {
                value: 8,
                message: 'Usa al menos 8 caracteres.',
              },
            })}
          />

          <FormCheckbox
            id="rememberMe"
            label="Recordarme en este dispositivo"
            {...register('rememberMe')}
          />

          {submitError ? (
            <p className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              {submitError}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full items-center justify-center rounded-2xl bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Iniciando sesión...' : 'Entrar'}
          </button>
        </form>

        <div className="mt-6 flex flex-col gap-3 text-sm text-slate-300 sm:flex-row sm:items-center sm:justify-between">
          <Link to="/forgot-password" className="hover:text-amber-300">
            ¿Has olvidado tu contraseña?
          </Link>
          <Link to="/register" className="hover:text-amber-300">
            Crear una cuenta
          </Link>
        </div>
      </div>
    </section>
  );
}
