-- 20261215000200_jaanify_reset_sequences.sql
-- Run AFTER scripts/migrate-to-supabase.mjs --apply (so the identity
-- sequences do not collide with preserved IDs).
--
-- NOTE: uses setval on the identity sequences. If a table is empty the
-- coalesce(max(id), 1) avoids setval(…, 0).

select setval(
  pg_get_serial_sequence('public.admin_users', 'id'),
  (select coalesce(max(id), 1) from public.admin_users)
);
select setval(
  pg_get_serial_sequence('public.blogs', 'id'),
  (select coalesce(max(id), 1) from public.blogs)
);
select setval(
  pg_get_serial_sequence('public.contact_queries', 'id'),
  (select coalesce(max(id), 1) from public.contact_queries)
);
select setval(
  pg_get_serial_sequence('public.analytics_events', 'id'),
  (select coalesce(max(id), 1) from public.analytics_events)
);
