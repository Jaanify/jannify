-- 20261215000400_jaanify_rate_limits.sql
-- Distributed login rate limiting (works across serverless instances).
-- Non-destructive (new table + index only).

create table if not exists public.login_rate_limits (
  key text primary key,
  failed_count integer not null default 0,
  reset_at timestamptz not null
);

create index if not exists idx_login_rate_limits_reset
  on public.login_rate_limits (reset_at);

grant select, insert, update, delete on public.login_rate_limits to service_role;
