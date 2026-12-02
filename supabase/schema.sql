-- LexiLadder database schema
-- Run once in Supabase: Dashboard → SQL Editor → paste → Run.
-- BEFORE RUNNING: replace owner@example.com (2 places) with your Google e-mail (same as ALLOWED_EMAIL).

create table if not exists public.kv (
  user_id    uuid        not null references auth.users (id) on delete cascade,
  key        text        not null,
  value      jsonb       not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

alter table public.kv enable row level security;

-- Only the owner (signed in with this exact Google e-mail) can touch their own rows.
drop policy if exists "owner only" on public.kv;
create policy "owner only" on public.kv
  for all
  to authenticated
  using (
    auth.uid() = user_id
    and lower(auth.jwt() ->> 'email') = 'owner@example.com'
  )
  with check (
    auth.uid() = user_id
    and lower(auth.jwt() ->> 'email') = 'owner@example.com'
  );

create index if not exists kv_user_prefix on public.kv (user_id, key text_pattern_ops);
