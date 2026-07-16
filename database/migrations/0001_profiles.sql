-- Tabla de perfiles básicos del protagonista
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  timezone text not null default 'UTC',
  locale text not null default 'es-ES',
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint profiles_display_name_not_blank check (char_length(trim(display_name)) > 0),
  constraint profiles_timezone_not_blank check (char_length(trim(timezone)) > 0),
  constraint profiles_locale_not_blank check (char_length(trim(locale)) > 0)
);

-- Mantiene updated_at sincronizado
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row
execute function public.set_updated_at();

-- Crea el perfil automáticamente al registrar una cuenta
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
begin
  metadata := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  profile_name := coalesce(
    nullif(trim(metadata->>'display_name'), ''),
    nullif(trim(metadata->>'name'), ''),
    nullif(trim(metadata->>'full_name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'Protagonista'
  );
  profile_timezone := coalesce(nullif(trim(metadata->>'timezone'), ''), 'UTC');
  profile_locale := coalesce(nullif(trim(metadata->>'locale'), ''), 'es-ES');

  insert into public.profiles (
    id,
    display_name,
    timezone,
    locale,
    onboarding_completed
  )
  values (
    new.id,
    profile_name,
    profile_timezone,
    profile_locale,
    false
  )
  on conflict (id) do update set
    display_name = excluded.display_name,
    timezone = excluded.timezone,
    locale = excluded.locale;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
after insert on auth.users
for each row
execute function public.handle_new_user_profile();

alter table public.profiles enable row level security;

drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own
on public.profiles
for select
using (auth.uid() = id);

drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own
on public.profiles
for insert
with check (auth.uid() = id);

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own
on public.profiles
for update
using (auth.uid() = id)
with check (auth.uid() = id);
