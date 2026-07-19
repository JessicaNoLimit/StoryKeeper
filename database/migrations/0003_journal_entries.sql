create extension if not exists pgcrypto;

create table if not exists public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text,
  content text not null,
  entry_date date not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint journal_entries_content_not_blank check (char_length(trim(content)) > 0),
  constraint journal_entries_content_max_length check (char_length(trim(content)) <= 12000),
  constraint journal_entries_title_length check (title is null or char_length(trim(title)) between 1 and 120)
);

create index if not exists journal_entries_user_entry_date_created_at_idx
  on public.journal_entries (user_id, entry_date desc, created_at desc);

create index if not exists journal_entries_user_created_at_idx
  on public.journal_entries (user_id, created_at desc);

create index if not exists journal_entries_user_updated_at_idx
  on public.journal_entries (user_id, updated_at desc);

drop trigger if exists journal_entries_set_updated_at on public.journal_entries;
create trigger journal_entries_set_updated_at
before update on public.journal_entries
for each row
execute function public.set_updated_at();

alter table public.journal_entries enable row level security;

drop policy if exists journal_entries_select_own on public.journal_entries;
create policy journal_entries_select_own
on public.journal_entries
for select
using (auth.uid() = user_id);

drop policy if exists journal_entries_insert_own on public.journal_entries;
create policy journal_entries_insert_own
on public.journal_entries
for insert
with check (auth.uid() = user_id);

drop policy if exists journal_entries_update_own on public.journal_entries;
create policy journal_entries_update_own
on public.journal_entries
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists journal_entries_delete_own on public.journal_entries;
create policy journal_entries_delete_own
on public.journal_entries
for delete
using (auth.uid() = user_id);
