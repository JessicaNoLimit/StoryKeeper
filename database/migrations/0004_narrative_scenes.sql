create table if not exists public.narrative_scenes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  journal_entry_id uuid not null references public.journal_entries(id) on delete cascade,
  title text,
  content text,
  generation_status text not null default 'pending',
  provider text,
  model text,
  prompt_version text not null,
  generation_attempts integer not null default 0,
  last_error_code text,
  generation_started_at timestamptz,
  generated_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint narrative_scenes_title_length check (title is null or char_length(trim(title)) between 1 and 160),
  constraint narrative_scenes_content_length check (content is null or char_length(trim(content)) between 1 and 12000),
  constraint narrative_scenes_provider_length check (provider is null or char_length(trim(provider)) between 1 and 80),
  constraint narrative_scenes_model_length check (model is null or char_length(trim(model)) between 1 and 120),
  constraint narrative_scenes_prompt_version_length check (char_length(trim(prompt_version)) > 0 and char_length(trim(prompt_version)) <= 80),
  constraint narrative_scenes_last_error_code_length check (last_error_code is null or char_length(trim(last_error_code)) between 1 and 80),
  constraint narrative_scenes_generation_status_allowed check (generation_status in ('pending', 'processing', 'completed', 'failed')),
  constraint narrative_scenes_generation_attempts_nonnegative check (generation_attempts >= 0)
);

create unique index if not exists narrative_scenes_journal_entry_id_key
  on public.narrative_scenes (journal_entry_id);

create index if not exists narrative_scenes_user_created_at_idx
  on public.narrative_scenes (user_id, created_at desc);

create index if not exists narrative_scenes_user_status_updated_at_idx
  on public.narrative_scenes (user_id, generation_status, updated_at desc);

drop trigger if exists narrative_scenes_set_updated_at on public.narrative_scenes;
create trigger narrative_scenes_set_updated_at
before update on public.narrative_scenes
for each row
execute function public.set_updated_at();

alter table public.narrative_scenes enable row level security;

drop policy if exists narrative_scenes_select_own on public.narrative_scenes;
create policy narrative_scenes_select_own
on public.narrative_scenes
for select
using (auth.uid() = user_id);

drop policy if exists narrative_scenes_insert_own on public.narrative_scenes;
create policy narrative_scenes_insert_own
on public.narrative_scenes
for insert
with check (auth.uid() = user_id);

drop policy if exists narrative_scenes_update_own on public.narrative_scenes;
create policy narrative_scenes_update_own
on public.narrative_scenes
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists narrative_scenes_delete_own on public.narrative_scenes;
create policy narrative_scenes_delete_own
on public.narrative_scenes
for delete
using (auth.uid() = user_id);
