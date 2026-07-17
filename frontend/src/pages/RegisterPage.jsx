import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { FormField } from '../components/forms/FormField.jsx';
import { LoadingScreen } from '../components/LoadingScreen.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useTechnicalForm } from '../hooks/useTechnicalForm.js';
import {
  getFriendlyAuthError,
  getPasswordHelpMessage,
} from '../utils/auth-errors.js';

export function RegisterPage() {
  const navigate = useNavigate();
  const { signUp, isAuthenticated, isLoading } = useAuth();
  const [submitError, setSubmitError] = useState('');
  const [submitMessage, setSubmitMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useTechnicalForm({
    defaultValues: {
      displayName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const passwordValue = watch('password');

  const onSubmit = async (values) => {
    setSubmitError('');
    setSubmitMessage('');
    setIsSubmitting(true);

    try {
      const result = await signUp({
        displayName: values.displayName.trim(),
        email: values.email.trim(),
        password: values.password,
      });

      if (result.session) {
        navigate('/app/profile', {
          replace: true,
          state: {
            registrationSuccess:
              'Tu cuenta se ha creado correctamente. Ya puedes empezar a escribir.',
          },
        });
        return;
      }

      setSubmitMessage(
        'Tu cuenta se ha creado. Revisa tu bandeja de entrada para verificar el correo y terminar el acceso.',
      );
    } catch (error) {
      setSubmitError(
        getFriendlyAuthError(
          error,
          'No hemos podido crear tu cuenta ahora mismo. Revisa los datos e inténtalo otra vez.',
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <LoadingScreen
        title="Preparando el registro"
        description="Estamos comprobando tu sesión antes de mostrar el formulario."
      />
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/app/profile" replace />;
  }

  return (
    <section className="mx-auto flex min-h-[80vh] w-full max-w-2xl items-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="w-full rounded-3xl border border-slate-800 bg-slate-950/75 p-6 shadow-2xl shadow-slate-950/40 sm:p-8">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.4em] text-amber-300">
            Registro
          </p>
          <h1 className="text-3xl font-semibold text-white">Crea tu cuenta</h1>
          <p className="max-w-xl text-sm leading-6 text-slate-300">
            Abre tu diario privado con una cuenta de Supabase. Si tu proyecto
            requiere verificar el correo, te lo mostraremos al terminar.
          </p>
        </div>

        <div className="mt-6 rounded-2xl border border-amber-400/15 bg-amber-400/5 p-4 text-sm leading-6 text-slate-300">
          <p className="font-semibold text-slate-100">Antes de empezar</p>
          <ul className="mt-3 space-y-2">
            <li>
              Guardamos tu nombre en el perfil y en los metadatos de auth.
            </li>
            <li>Usamos la validación ya presente en la aplicación.</li>
            <li>
              Si la sesión se activa al instante, entrarás directamente al
              perfil.
            </li>
          </ul>
        </div>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit(onSubmit)}>
          <FormField
            id="displayName"
            type="text"
            label="Nombre"
            autoComplete="name"
            placeholder="Tu nombre"
            error={errors.displayName?.message}
            {...register('displayName', {
              required: 'Escribe tu nombre.',
              setValueAs: (value) => value.trim(),
              validate: (value) =>
                value.trim().length >= 2 ||
                'El nombre debe tener al menos 2 caracteres.',
            })}
          />

          <FormField
            id="email"
            type="email"
            label="Correo electrónico"
            autoComplete="email"
            placeholder="tu@correo.com"
            error={errors.email?.message}
            {...register('email', {
              required: 'Escribe tu correo.',
              setValueAs: (value) => value.trim(),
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
            autoComplete="new-password"
            placeholder="Crea una contraseña"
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
            placeholder="Repite la contraseña"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword', {
              required: 'Confirma tu contraseña.',
              validate: (value) =>
                value === passwordValue || 'Las contraseñas no coinciden.',
            })}
          />

          {submitError ? (
            <p
              className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
              role="alert"
            >
              {submitError}
            </p>
          ) : null}

          {submitMessage ? (
            <p
              className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100"
              role="status"
            >
              {submitMessage}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full items-center justify-center rounded-2xl bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:ring-offset-2 focus:ring-offset-slate-950 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Creando cuenta...' : 'Crear cuenta'}
          </button>
        </form>

        <div className="mt-6 flex flex-col gap-3 text-sm text-slate-300 sm:flex-row sm:items-center sm:justify-between">
          <Link
            to="/login"
            className="transition hover:text-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:ring-offset-2 focus:ring-offset-slate-950"
          >
            ¿Ya tienes una cuenta? Entrar
          </Link>
          <Link
            to="/"
            className="transition hover:text-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:ring-offset-2 focus:ring-offset-slate-950"
          >
            Volver al inicio
          </Link>
        </div>
      </div>
    </section>
  );
}
