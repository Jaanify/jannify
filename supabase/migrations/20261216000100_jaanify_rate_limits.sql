-- 20261216000100_jaanify_rate_limits.sql
-- Distributed rate limiting for public/state-changing APIs (contact, analytics).
-- Non-destructive: creates a new table + index and grants service_role access.
--
-- APPROVAL REQUIRED before applying (database schema change).
-- Apply: npx supabase db push --remote  (or paste into Supabase SQL Editor)

create table if not exists public.rate_limits (
  key text primary key,
  count integer not null default 0,
  reset_at timestamptz not null
);

create index if not exists idx_rate_limits_reset
  on public.rate_limits (reset_at);

grant select, insert, update, delete on public.rate_limits to service_role;
