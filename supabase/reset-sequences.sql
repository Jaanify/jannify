-- Run AFTER scripts/migrate-to-supabase.mjs --apply has preserved
-- existing SQLite ids, so future inserts do not collide with them.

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
