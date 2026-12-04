-- =====================================================================
-- TEMPULLI - Rregullimi i sigurise #1  (2026-12-04)
-- Ekzekuto te Supabase -> SQL Editor. Gjithcka ne nje transaksion:
-- nese del ndonje gabim, asgje nuk ndryshon.
-- =====================================================================
begin;

-- ---------- 1) Fotot e lajmeve (bucket: news-images) ----------
-- PROBLEMI: kushdo nga interneti (pa login) mund te ngarkonte skedare.
drop policy if exists "Allow public upload news images" on storage.objects;

drop policy if exists news_images_admin_insert on storage.objects;
create policy news_images_admin_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'news-images'
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists news_images_admin_update on storage.objects;
create policy news_images_admin_update on storage.objects
  for update to authenticated
  using (bucket_id = 'news-images'
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (bucket_id = 'news-images'
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists news_images_admin_delete on storage.objects;
create policy news_images_admin_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'news-images'
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- ---------- 2) Fotot e banerave (bucket: ad-banners) ----------
-- PROBLEMI: kushdo (pa login) mund te ngarkonte, ZEVENDESONTE ose FSHINTE
-- fotot e sponsoreve.
drop policy if exists ad_banners_upload on storage.objects;
drop policy if exists ad_banners_update on storage.objects;
drop policy if exists ad_banners_delete on storage.objects;

drop policy if exists ad_banners_admin_insert on storage.objects;
create policy ad_banners_admin_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'ad-banners'
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists ad_banners_admin_update on storage.objects;
create policy ad_banners_admin_update on storage.objects
  for update to authenticated
  using (bucket_id = 'ad-banners'
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (bucket_id = 'ad-banners'
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists ad_banners_admin_delete on storage.objects;
create policy ad_banners_admin_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'ad-banners'
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- ---------- 3) Banerat: publiku sheh VETEM ato aktive dhe brenda dates ----------
-- Kjo ben qe baneri te zhduket vete kur skadon (edhe pa ndryshim kodi).
-- Admini vazhdon t'i shohe te gjitha (policy ad_banners_admin_manage).
drop policy if exists ad_banners_public_read on public.ad_banners;

create policy ad_banners_public_read on public.ad_banners
  for select to anon, authenticated
  using (
    is_active = true
    and (start_date is null or start_date <= now())
    and (end_date   is null or end_date   >  now())
  );

commit;

-- ---------- 4) KONTROLL: tabela pa RLS (duhet te dale bosh) ----------
select n.nspname as schema, c.relname as tabela
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where c.relkind = 'r' and n.nspname = 'public' and not c.relrowsecurity;
