-- Perfil completo del protagonista en la misma fuente de verdad
alter table public.profiles
  add column if not exists real_name text,
  add column if not exists protagonist_name text,
  add column if not exists protagonist_description text,
  add column if not exists birth_date date,
  add column if not exists narrative_tone text not null default 'calido',
  add column if not exists symbolic_fantasy_level text not null default 'sutil',
  add column if not exists skin_tone text not null default 'clara',
  add column if not exists hair_style text not null default 'media_melena',
  add column if not exists hair_color text not null default 'castano',
  add column if not exists eye_color text not null default 'marron',
  add column if not exists clothing_style text not null default 'casual';

-- Rellena perfiles antiguos con valores conservadores y editables
update public.profiles
set
  real_name = coalesce(nullif(trim(real_name), ''), display_name),
  protagonist_name = coalesce(nullif(trim(protagonist_name), ''), display_name),
  protagonist_description = nullif(trim(protagonist_description), ''),
  narrative_tone = coalesce(nullif(trim(narrative_tone), ''), 'calido'),
  symbolic_fantasy_level = coalesce(nullif(trim(symbolic_fantasy_level), ''), 'sutil'),
  skin_tone = coalesce(nullif(trim(skin_tone), ''), 'clara'),
  hair_style = coalesce(nullif(trim(hair_style), ''), 'media_melena'),
  hair_color = coalesce(nullif(trim(hair_color), ''), 'castano'),
  eye_color = coalesce(nullif(trim(eye_color), ''), 'marron'),
  clothing_style = coalesce(nullif(trim(clothing_style), ''), 'casual')
where
  real_name is null
  or trim(real_name) = ''
  or protagonist_name is null
  or trim(protagonist_name) = ''
  or protagonist_description is null
  or trim(protagonist_description) = ''
  or trim(narrative_tone) = ''
  or trim(symbolic_fantasy_level) = ''
  or trim(skin_tone) = ''
  or trim(hair_style) = ''
  or trim(hair_color) = ''
  or trim(eye_color) = ''
  or trim(clothing_style) = '';

alter table public.profiles
  alter column real_name set default 'Protagonista',
  alter column protagonist_name set default 'Protagonista',
  alter column real_name set not null,
  alter column protagonist_name set not null,
  alter column protagonist_description drop not null;

-- Catálogos cerrados para el avatar y las preferencias de fase 2
alter table public.profiles
  drop constraint if exists profiles_real_name_not_blank,
  drop constraint if exists profiles_protagonist_name_not_blank,
  drop constraint if exists profiles_narrative_tone_allowed,
  drop constraint if exists profiles_symbolic_fantasy_level_allowed,
  drop constraint if exists profiles_skin_tone_allowed,
  drop constraint if exists profiles_hair_style_allowed,
  drop constraint if exists profiles_hair_color_allowed,
  drop constraint if exists profiles_eye_color_allowed,
  drop constraint if exists profiles_clothing_style_allowed;

alter table public.profiles
  add constraint profiles_real_name_not_blank check (char_length(trim(real_name)) > 0),
  add constraint profiles_protagonist_name_not_blank check (char_length(trim(protagonist_name)) > 0),
  add constraint profiles_narrative_tone_allowed check (narrative_tone in ('intimo', 'calido', 'reflexivo', 'ligero', 'poetico')),
  add constraint profiles_symbolic_fantasy_level_allowed check (symbolic_fantasy_level in ('ninguna', 'sutil', 'moderada')),
  add constraint profiles_skin_tone_allowed check (skin_tone in ('muy_clara', 'clara', 'media', 'morena', 'oscura')),
  add constraint profiles_hair_style_allowed check (hair_style in ('corto', 'media_melena', 'largo', 'rizado', 'recogido', 'rapado')),
  add constraint profiles_hair_color_allowed check (hair_color in ('negro', 'castano_oscuro', 'castano', 'rubio', 'pelirrojo', 'gris', 'fantasia')),
  add constraint profiles_eye_color_allowed check (eye_color in ('marron', 'verde', 'azul', 'gris', 'avellana', 'negro')),
  add constraint profiles_clothing_style_allowed check (clothing_style in ('casual', 'elegante', 'comoda', 'deportiva', 'creativa', 'clasica'));

-- La creación automática sigue siendo idempotente, pero ahora rellena el perfil completo
create or replace function public.handle_new_user_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  metadata jsonb;
  profile_name text;
  profile_timezone text;
  profile_locale text;
  profile_real_name text;
  profile_protagonist_name text;
begin
  metadata := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  profile_name := coalesce(
    nullif(trim(metadata->>'display_name'), ''),
    nullif(trim(metadata->>'name'), ''),
    nullif(trim(metadata->>'full_name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'Protagonista'
  );
  profile_real_name := coalesce(
    nullif(trim(metadata->>'real_name'), ''),
    profile_name
  );
  profile_protagonist_name := coalesce(
    nullif(trim(metadata->>'protagonist_name'), ''),
    profile_name
  );
  profile_timezone := coalesce(nullif(trim(metadata->>'timezone'), ''), 'UTC');
  profile_locale := coalesce(nullif(trim(metadata->>'locale'), ''), 'es-ES');

  insert into public.profiles (
    id,
    display_name,
    real_name,
    protagonist_name,
    protagonist_description,
    birth_date,
    timezone,
    locale,
    narrative_tone,
    symbolic_fantasy_level,
    skin_tone,
    hair_style,
    hair_color,
    eye_color,
    clothing_style,
    onboarding_completed
  )
  values (
    new.id,
    profile_name,
    profile_real_name,
    profile_protagonist_name,
    null,
    null,
    profile_timezone,
    profile_locale,
    'calido',
    'sutil',
    'clara',
    'media_melena',
    'castano',
    'marron',
    'casual',
    false
  )
  on conflict (id) do update set
    display_name = excluded.display_name,
    real_name = excluded.real_name,
    protagonist_name = excluded.protagonist_name,
    protagonist_description = excluded.protagonist_description,
    birth_date = excluded.birth_date,
    timezone = excluded.timezone,
    locale = excluded.locale,
    narrative_tone = excluded.narrative_tone,
    symbolic_fantasy_level = excluded.symbolic_fantasy_level,
    skin_tone = excluded.skin_tone,
    hair_style = excluded.hair_style,
    hair_color = excluded.hair_color,
    eye_color = excluded.eye_color,
    clothing_style = excluded.clothing_style;

  return new;
end;
$$;
