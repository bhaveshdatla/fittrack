-- Run once in Supabase SQL Editor. Safe to re-run.
create table if not exists public.fittrack_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  kind text not null check (kind in ('food','exercise','checkin','profile')),
  entry_date date not null default current_date,
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  created_at timestamptz not null default now()
);
create index if not exists fittrack_entries_user_date_idx on public.fittrack_entries(user_id, entry_date desc);
alter table public.fittrack_entries enable row level security;
revoke all on public.fittrack_entries from anon;
grant select, insert, update, delete on public.fittrack_entries to authenticated;
drop policy if exists "own select" on public.fittrack_entries;
create policy "own select" on public.fittrack_entries for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "own insert" on public.fittrack_entries;
create policy "own insert" on public.fittrack_entries for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "own update" on public.fittrack_entries;
create policy "own update" on public.fittrack_entries for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "own delete" on public.fittrack_entries;
create policy "own delete" on public.fittrack_entries for delete to authenticated using ((select auth.uid()) = user_id);
