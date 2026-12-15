-- 20261215000300_jaanify_grants.sql
-- Ensure the PostgREST/secret-key roles can read/write the app tables and
-- storage objects created by the init migration. Non-destructive (GRANT only).
--
-- The app connects with the secret/service role key; this guarantees
-- explicit access even if the migration was run by a different role.

grant usage on schema public to anon, authenticated, service_role;

grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

-- Storefront: public read for published blogs; everything else locked down.
grant select on public.blogs to anon, authenticated;

-- Users/contacts/content/analytics: server-only (service_role). No anon access.
revoke all on public.admin_users from anon, authenticated;
revoke all on public.admin_sessions from anon, authenticated;
revoke all on public.contact_queries from anon, authenticated;
revoke all on public.site_content from anon, authenticated;
revoke all on public.analytics_events from anon, authenticated;
