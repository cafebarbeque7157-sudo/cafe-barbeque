-- CAFE BARBEQUE: Supabase setup
-- 1. Create a PUBLIC Storage bucket named cafe-assets.
-- 2. Add the policies below. Only signed-in admins can upload/replace files.
-- 3. Keep the service-role key secret; only use the anon/publishable key in the browser.

insert into storage.buckets (id, name, public)
values ('cafe-assets', 'cafe-assets', true)
on conflict (id) do update set public = true;

create policy "Public can view cafe assets"
on storage.objects for select
using (bucket_id = 'cafe-assets');

create policy "Authenticated admins can upload cafe assets"
on storage.objects for insert to authenticated
with check (bucket_id = 'cafe-assets');

create policy "Authenticated admins can update cafe assets"
on storage.objects for update to authenticated
using (bucket_id = 'cafe-assets')
with check (bucket_id = 'cafe-assets');

create policy "Authenticated admins can delete cafe assets"
on storage.objects for delete to authenticated
using (bucket_id = 'cafe-assets');
