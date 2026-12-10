-- =====================================================================
-- TEMPULLI - "Kufiri sot": pikat kufitare dhe pritjet (i perditeson admini)
-- Ekzekuto te Supabase -> SQL Editor -> Run. E sigurt per disa ekzekutime.
-- =====================================================================
create table if not exists public.border_crossings (
  id bigint generated always as identity primary key,
  name text not null unique,
  route text not null,             -- p.sh. "Kosovë – Serbi"
  maps_query text not null,        -- per Google Maps (trafiku)
  wait_level smallint,             -- 0 pa pritje · 1 deri 30 min · 2 30–60 · 3 1–2 ore · 4 mbi 2 ore · null e panjohur
  note text,
  sort_order integer not null default 0,
  updated_at timestamptz
);
alter table public.border_crossings add column if not exists camera_url text;
alter table public.border_crossings add column if not exists camera_source text;
alter table public.border_crossings enable row level security;

drop policy if exists "border public read" on public.border_crossings;
create policy "border public read" on public.border_crossings for select using (true);

drop policy if exists "border admin" on public.border_crossings;
create policy "border admin" on public.border_crossings for all
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- Pikat e Kosoves vijne automatikisht nga MPB; ketu jane ato qe i perditeson admini
insert into public.border_crossings (name, route, maps_query, sort_order) values
  ('Preshevë (Tabanoc)', 'Serbi – Maqedoni e Veriut', 'Tabanovce border crossing', 1),
  ('Horgosh (Röszke)', 'Hungari – Serbi', 'Horgos Roszke border crossing', 2),
  ('Batrovci (Bajakovo)', 'Kroaci – Serbi', 'Batrovci Bajakovo border crossing', 3),
  ('Gradina (Kalotina)', 'Bullgari – Serbi', 'Gradina Kalotina border crossing', 4),
  ('Kakavijë', 'Greqi – Shqipëri', 'Kakavia border crossing', 5),
  ('Tompa (Kelebija)', 'Hungari – Serbi', 'Tompa Kelebija border crossing', 6),
  ('Bregana (Obrežje)', 'Slloveni – Kroaci', 'Bregana Obrezje border crossing', 7),
  ('Karavanke', 'Austri – Slloveni', 'Karawanken tunnel border', 8),
  ('Spielfeld (Šentilj)', 'Austri – Slloveni', 'Spielfeld Sentilj border crossing', 9),
  ('Evzonoi (Bogorodicë)', 'Greqi – Maqedoni e Veriut', 'Evzoni Bogorodica border crossing', 10),
  ('Hani i Hotit', 'Mal i Zi – Shqipëri', 'Hani i Hotit border crossing', 11)
on conflict (name) do nothing;

select name, route from public.border_crossings order by sort_order;
