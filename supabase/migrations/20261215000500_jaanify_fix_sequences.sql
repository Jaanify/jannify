-- 20261215000500_jaanify_fix_sequences.sql
-- Ensure identity sequences are ahead of the max(id) after migration/restores.
-- setval(seq, max, true) => nextval() returns max + 1 (no collision).
-- Non-destructive (sequence metadata only). Safe to re-run.

select setval(
  pg_get_serial_sequence('public.admin_users', 'id'),
  (select coalesce(max(id), 1) from public.admin_users),
  true
);
select setval(
  pg_get_serial_sequence('public.blogs', 'id'),
  (select coalesce(max(id), 1) from public.blogs),
  true
);
select setval(
  pg_get_serial_sequence('public.contact_queries', 'id'),
  (select coalesce(max(id), 1) from public.contact_queries),
  true
);
select setval(
  pg_get_serial_sequence('public.analytics_events', 'id'),
  (select coalesce(max(id), 1) from public.analytics_events),
  true
);
