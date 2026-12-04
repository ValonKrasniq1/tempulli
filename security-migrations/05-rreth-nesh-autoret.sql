-- =====================================================================
-- TEMPULLI - Rreth nesh, Redaksia, Politika editoriale, Autoret
-- Ekzekuto te Supabase -> SQL Editor -> Run. E sigurt per disa ekzekutime.
-- =====================================================================
begin;

-- Te dhenat e portalit qe i ploteson nga admini
create table if not exists public.site_settings (
  key        text primary key,
  value      text,
  updated_at timestamptz not null default now()
);
alter table public.site_settings enable row level security;

drop policy if exists site_settings_public_read on public.site_settings;
create policy site_settings_public_read on public.site_settings
  for select to anon, authenticated using (true);

drop policy if exists site_settings_admin_manage on public.site_settings;
create policy site_settings_admin_manage on public.site_settings
  for all to authenticated
  using      (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- Autori i lajmit
alter table public.posts add column if not exists author_name text;
-- Data e perditesimit (per Google: "Perditesuar me ...")
alter table public.posts add column if not exists updated_at timestamptz;

commit;

select '✅ Gati - Rreth nesh dhe autoret jane aktive' as rezultati;
