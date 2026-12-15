-- Supabase Storage for blog images.
-- Run in Supabase Dashboard → SQL Editor (after supabase/schema.sql),
-- or create the bucket in Dashboard → Storage.
--
-- The Next.js server uploads with the service role key (bypasses
-- policies). Visitors only need public read access to images.

insert into storage.buckets (id, name, public)
values ('blog-images', 'blog-images', true)
on conflict (id) do nothing;

-- Public read (images are embedded on the public website).
drop policy if exists "Public read blog images" on storage.objects;
create policy "Public read blog images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'blog-images');

-- Authenticated users may manage uploads via the API (defense in depth;
-- server writes use the service role and bypass these policies anyway).
drop policy if exists "Authenticated insert blog images" on storage.objects;
create policy "Authenticated insert blog images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'blog-images');

drop policy if exists "Authenticated update blog images" on storage.objects;
create policy "Authenticated update blog images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'blog-images')
  with check (bucket_id = 'blog-images');

drop policy if exists "Authenticated delete blog images" on storage.objects;
create policy "Authenticated delete blog images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'blog-images');
