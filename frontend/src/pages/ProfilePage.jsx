import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useProfileQuery } from '../features/profile/useProfileQuery.js';
import { useTechnicalForm } from '../hooks/useTechnicalForm.js';
import { FormField } from '../components/forms/FormField.jsx';
import { FormSelect } from '../components/forms/FormSelect.jsx';
import { FormTextarea } from '../components/forms/FormTextarea.jsx';
import { LoadingScreen } from '../components/LoadingScreen.jsx';
import { getFriendlyAuthError } from '../utils/auth-errors.js';
import { ProtagonistAvatar } from '../components/profile/ProtagonistAvatar.jsx';
import {
  clothingStyleOptions,
  eyeColorOptions,
  hairColorOptions,
  hairStyleOptions,
  localeOptions,
  narrativeToneOptions,
  symbolicFantasyOptions,
  skinToneOptions,
} from '../data/profile-options.js';

function createEmptyProfileForm() {
  return {
    display_name: '',
    real_name: '',
    protagonist_name: '',
    protagonist_description: '',
    birth_date: '',
    timezone: 'UTC',
    locale: 'es-ES',
    narrative_tone: 'calido',
    symbolic_fantasy_level: 'sutil',
    skin_tone: 'clara',
    hair_style: 'media_melena',
    hair_color: 'castano',
    eye_color: 'marron',
    clothing_style: 'casual',
  };
}

function mapProfileToForm(profile) {
  if (!profile) {
    return createEmptyProfileForm();
  }

  return {
    display_name: profile.display_name || '',
    real_name: profile.real_name || profile.display_name || '',
    protagonist_name: profile.protagonist_name || profile.display_name || '',
    protagonist_description: profile.protagonist_description || '',
    birth_date: profile.birth_date || '',
    timezone: profile.timezone || 'UTC',
    locale: profile.locale || 'es-ES',
    narrative_tone: profile.narrative_tone || 'calido',
    symbolic_fantasy_level: profile.symbolic_fantasy_level || 'sutil',
    skin_tone: profile.skin_tone || 'clara',
    hair_style: profile.hair_style || 'media_melena',
    hair_color: profile.hair_color || 'castano',
    eye_color: profile.eye_color || 'marron',
    clothing_style: profile.clothing_style || 'casual',
  };
}

function getOptionLabel(options, value) {
  return options.find((option) => option.value === value)?.label || value;
}

function SectionCard({ title, description, children }) {
  return (
    <section className="rounded-3xl border border-slate-800 bg-slate-950/75 p-5 shadow-2xl shadow-slate-950/35 sm:p-6">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold text-white">{title}</h2>
        {description ? (
          <p className="max-w-2xl text-sm leading-6 text-slate-300">
            {description}
          </p>
        ) : null}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function ProfilePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    profile: authProfile,
    session,
    isLoading,
    signOut,
    saveProfile,
    refreshProfile,
  } = useAuth();
  const profileQuery = useProfileQuery(Boolean(session));
  const [submitError, setSubmitError] = useState('');
  const [submitMessage, setSubmitMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const profile = profileQuery.data || authProfile;
  const resolvedLocaleOptions =
    profile && !localeOptions.some((option) => option.value === profile.locale)
      ? [...localeOptions, { value: profile.locale, label: profile.locale }]
      : localeOptions;
  const registrationSuccessMessage = location.state?.registrationSuccess;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty },
  } = useTechnicalForm({
    defaultValues: createEmptyProfileForm(),
  });

  const watchedValues = watch();

  useEffect(() => {
    if (profile) {
      reset(mapProfileToForm(profile));
    }
  }, [profile, reset]);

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
      const updatedProfile = await saveProfile({
        display_name: values.display_name.trim(),
        real_name: values.real_name.trim(),
        protagonist_name: values.protagonist_name.trim(),
        protagonist_description: values.protagonist_description.trim() || null,
        birth_date: values.birth_date || null,
        timezone: values.timezone.trim(),
        locale: values.locale,
        narrative_tone: values.narrative_tone,
        symbolic_fantasy_level: values.symbolic_fantasy_level,
        skin_tone: values.skin_tone,
        hair_style: values.hair_style,
        hair_color: values.hair_color,
        eye_color: values.eye_color,
        clothing_style: values.clothing_style,
      });

      reset(mapProfileToForm(updatedProfile));
      setSubmitMessage('Tu protagonista se ha guardado.');
    } catch (error) {
      setSubmitError(
        getFriendlyAuthError(
          error,
          'No hemos podido guardar tu protagonista ahora mismo. Inténtalo otra vez.',
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading || profileQuery.isLoading) {
    return (
      <LoadingScreen
        title="Cargando tu protagonista"
        description="Estamos leyendo tu perfil de forma segura para mostrarlo completo."
      />
    );
  }

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {registrationSuccessMessage ? (
        <div
          className="rounded-3xl border border-emerald-500/25 bg-emerald-500/10 px-5 py-4 text-sm leading-6 text-emerald-100 shadow-2xl shadow-slate-950/25"
          role="status"
        >
          {registrationSuccessMessage}
        </div>
      ) : null}

      <header className="rounded-3xl border border-slate-800 bg-slate-950/75 p-6 shadow-2xl shadow-slate-950/35 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.4em] text-amber-300">
              Perfil
            </p>
            <h1 className="text-3xl font-semibold text-white sm:text-4xl">
              Tu protagonista
            </h1>
            <p className="max-w-3xl text-sm leading-6 text-slate-300 sm:text-base">
              Completa aquí la identidad, la apariencia y las preferencias que
              acompañarán a tu diario. Todo se guarda en tu perfil privado y se
              actualizará sin usar IA.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {isDirty ? (
              <span className="rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-amber-200">
                Cambios sin guardar
              </span>
            ) : null}
            <span className="rounded-full border border-slate-700 bg-slate-900/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-slate-200">
              Perfil privado
            </span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] ${
                profile?.email_verified
                  ? 'border border-emerald-500/25 bg-emerald-500/10 text-emerald-100'
                  : 'border border-amber-500/25 bg-amber-500/10 text-amber-100'
              }`}
            >
              {profile?.email_verified
                ? 'Correo verificado'
                : 'Verificación pendiente'}
            </span>
          </div>
        </div>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(280px,360px)_minmax(0,1fr)]">
        <aside className="space-y-6">
          <ProtagonistAvatar
            displayName={watchedValues.display_name}
            protagonistName={watchedValues.protagonist_name}
            skinTone={watchedValues.skin_tone}
            hairStyle={watchedValues.hair_style}
            hairColor={watchedValues.hair_color}
            eyeColor={watchedValues.eye_color}
            clothingStyle={watchedValues.clothing_style}
          />

          <SectionCard
            title="Datos de acceso"
            description="Tu correo sigue siendo de solo lectura y la verificación de cuenta permanece visible."
          >
            <div className="space-y-4 text-sm leading-6 text-slate-200">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-slate-400">
                  Correo
                </p>
                <p className="mt-2 break-words font-semibold text-white">
                  {profile?.email || session?.user?.email || ''}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-slate-400">
                  Estado
                </p>
                <p className="mt-2 font-semibold text-white">
                  {profile?.email_verified
                    ? 'Correo verificado'
                    : 'Pendiente de verificación'}
                </p>
              </div>
            </div>
          </SectionCard>

          <SectionCard
            title="Resumen rápido"
            description="Estos son los valores que se actualizarán en tu perfil."
          >
            <dl className="grid gap-4 text-sm">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <dt className="text-xs uppercase tracking-[0.3em] text-slate-400">
                  Nombre visible
                </dt>
                <dd className="mt-2 font-semibold text-white">
                  {watchedValues.display_name || 'Sin definir'}
                </dd>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <dt className="text-xs uppercase tracking-[0.3em] text-slate-400">
                  Protagonista
                </dt>
                <dd className="mt-2 font-semibold text-white">
                  {watchedValues.protagonist_name || 'Sin definir'}
                </dd>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <dt className="text-xs uppercase tracking-[0.3em] text-slate-400">
                  Apariencia
                </dt>
                <dd className="mt-2 font-semibold text-white">
                  {getOptionLabel(skinToneOptions, watchedValues.skin_tone)} ·{' '}
                  {getOptionLabel(hairStyleOptions, watchedValues.hair_style)} ·{' '}
                  {getOptionLabel(hairColorOptions, watchedValues.hair_color)}
                </dd>
              </div>
            </dl>
          </SectionCard>
        </aside>

        <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
          <SectionCard
            title="Identidad"
            description="Aquí quedan los datos personales principales del protagonista."
          >
            <div className="grid gap-5 md:grid-cols-2">
              <FormField
                id="display_name"
                type="text"
                label="Nombre visible"
                autoComplete="name"
                placeholder="Tu nombre visible"
                error={errors.display_name?.message}
                {...register('display_name', {
                  required: 'Escribe el nombre visible.',
                  minLength: {
                    value: 2,
                    message: 'Usa al menos 2 caracteres.',
                  },
                  maxLength: {
                    value: 80,
                    message:
                      'El nombre visible no puede superar 80 caracteres.',
                  },
                })}
              />

              <FormField
                id="real_name"
                type="text"
                label="Nombre real"
                autoComplete="name"
                placeholder="Tu nombre real"
                error={errors.real_name?.message}
                {...register('real_name', {
                  required: 'Escribe tu nombre real.',
                  minLength: {
                    value: 2,
                    message: 'Usa al menos 2 caracteres.',
                  },
                  maxLength: {
                    value: 80,
                    message: 'El nombre real no puede superar 80 caracteres.',
                  },
                })}
              />

              <FormField
                id="protagonist_name"
                type="text"
                label="Nombre del protagonista"
                autoComplete="name"
                placeholder="Nombre narrativo"
                error={errors.protagonist_name?.message}
                {...register('protagonist_name', {
                  required: 'Escribe el nombre del protagonista.',
                  minLength: {
                    value: 2,
                    message: 'Usa al menos 2 caracteres.',
                  },
                  maxLength: {
                    value: 80,
                    message:
                      'El nombre del protagonista no puede superar 80 caracteres.',
                  },
                })}
              />

              <FormField
                id="birth_date"
                type="date"
                label="Fecha de nacimiento"
                autoComplete="bday"
                error={errors.birth_date?.message}
                {...register('birth_date', {
                  validate: (value) => {
                    if (!value) {
                      return true;
                    }

                    const parsed = new Date(`${value}T00:00:00Z`);
                    if (
                      Number.isNaN(parsed.getTime()) ||
                      !/^\d{4}-\d{2}-\d{2}$/.test(value)
                    ) {
                      return 'Escribe una fecha válida.';
                    }

                    return true;
                  },
                })}
              />
            </div>

            <div className="mt-5">
              <FormTextarea
                id="protagonist_description"
                label="Descripción breve"
                placeholder="Un par de frases sobre cómo quieres recordar a tu protagonista"
                error={errors.protagonist_description?.message}
                helpText="Opcional. Máximo 240 caracteres."
                rows={4}
                {...register('protagonist_description', {
                  maxLength: {
                    value: 240,
                    message: 'La descripción no puede superar 240 caracteres.',
                  },
                })}
              />
            </div>
          </SectionCard>

          <SectionCard
            title="Apariencia"
            description="Las opciones cerradas mantienen el avatar consistente en toda la aplicación."
          >
            <div className="grid gap-5 md:grid-cols-2">
              <FormSelect
                id="skin_tone"
                label="Color de piel"
                error={errors.skin_tone?.message}
                {...register('skin_tone', {
                  required: 'Selecciona un color de piel.',
                })}
              >
                {skinToneOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </FormSelect>

              <FormSelect
                id="hair_style"
                label="Estilo de pelo"
                error={errors.hair_style?.message}
                {...register('hair_style', {
                  required: 'Selecciona un estilo de pelo.',
                })}
              >
                {hairStyleOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </FormSelect>

              <FormSelect
                id="hair_color"
                label="Color de pelo"
                error={errors.hair_color?.message}
                {...register('hair_color', {
                  required: 'Selecciona un color de pelo.',
                })}
              >
                {hairColorOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </FormSelect>

              <FormSelect
                id="eye_color"
                label="Color de ojos"
                error={errors.eye_color?.message}
                {...register('eye_color', {
                  required: 'Selecciona un color de ojos.',
                })}
              >
                {eyeColorOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </FormSelect>

              <FormSelect
                id="clothing_style"
                label="Ropa"
                error={errors.clothing_style?.message}
                {...register('clothing_style', {
                  required: 'Selecciona una opción de ropa.',
                })}
              >
                {clothingStyleOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </FormSelect>
            </div>
          </SectionCard>

          <SectionCard
            title="Preferencias"
            description="Estas preferencias preparan el terreno para futuras fases narrativas."
          >
            <div className="grid gap-5 md:grid-cols-2">
              <FormField
                id="timezone"
                type="text"
                label="Zona horaria"
                autoComplete="off"
                placeholder="Europe/Madrid"
                error={errors.timezone?.message}
                helpText="Usa un identificador IANA válido, por ejemplo Europe/Madrid o America/New_York."
                {...register('timezone', {
                  required: 'Escribe una zona horaria.',
                  minLength: {
                    value: 3,
                    message: 'La zona horaria es demasiado corta.',
                  },
                  maxLength: {
                    value: 80,
                    message: 'La zona horaria es demasiado larga.',
                  },
                  validate: (value) => {
                    try {
                      const supported =
                        typeof Intl.supportedValuesOf === 'function'
                          ? Intl.supportedValuesOf('timeZone')
                          : [];
                      return (
                        value === 'UTC' ||
                        supported.includes(value) ||
                        'La zona horaria no es válida.'
                      );
                    } catch {
                      return true;
                    }
                  },
                })}
              />

              <FormSelect
                id="locale"
                label="Idioma"
                error={errors.locale?.message}
                {...register('locale', {
                  required: 'Selecciona un idioma.',
                })}
              >
                {resolvedLocaleOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </FormSelect>

              <FormSelect
                id="narrative_tone"
                label="Tono narrativo preferido"
                error={errors.narrative_tone?.message}
                {...register('narrative_tone', {
                  required: 'Selecciona un tono narrativo.',
                })}
              >
                {narrativeToneOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </FormSelect>

              <FormSelect
                id="symbolic_fantasy_level"
                label="Fantasía simbólica"
                error={errors.symbolic_fantasy_level?.message}
                {...register('symbolic_fantasy_level', {
                  required: 'Selecciona un nivel de fantasía simbólica.',
                })}
              >
                {symbolicFantasyOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </FormSelect>
            </div>
          </SectionCard>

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

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={async () => {
                await signOut();
                navigate('/login', { replace: true });
              }}
              className="inline-flex items-center justify-center rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-100 transition hover:bg-rose-500/20 focus:outline-none focus:ring-2 focus:ring-rose-400/40 focus:ring-offset-2 focus:ring-offset-slate-950"
            >
              Cerrar sesión
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center rounded-2xl bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:ring-offset-2 focus:ring-offset-slate-950 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting
                ? 'Guardando protagonista...'
                : 'Guardar protagonista'}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
