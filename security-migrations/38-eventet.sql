-- =====================================================================
-- TEMPULLI 38 - Vetem tabela e Eventeve (pjesa 2 e SQL 25), per rastin kur SQL 25 nuk u ekzekutua.
-- Ekzekuto te Supabase -> SQL Editor -> Run. E sigurt per disa ekzekutime.
-- =====================================================================

-- 2) Eventet
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 140),
  category text not null default 'Tjetër'
    check (category in ('Tech','Biznes','Edukim','Kulturë','Muzikë','Sport','Festival','Tjetër')),
  city text not null default 'Prishtinë' check (char_length(city) <= 60),
  venue text check (char_length(venue) <= 120),
  starts_at timestamptz not null,
  ends_at timestamptz,
  url text check (url is null or url ~* '^https?://'),
  image_url text check (image_url is null or image_url ~* '^https://'),
  description text check (char_length(description) <= 1500),
  organizer text check (char_length(organizer) <= 120),
  price text check (char_length(price) <= 60),
  contact text check (char_length(contact) <= 120),   -- vetem per adminin (nuk del publik)
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  featured boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists events_starts_idx on public.events (status, starts_at);
alter table public.events enable row level security;

-- publiku sheh vetem eventet e miratuara
drop policy if exists events_public_read on public.events;
create policy events_public_read on public.events for select using (status = 'approved');

-- kushdo mund te propozoje nje event: hyn si "pending" dhe e miraton admini
drop policy if exists events_public_insert on public.events;
create policy events_public_insert on public.events for insert to anon, authenticated
  with check (status = 'pending' and featured = false and starts_at > now() - interval '1 day');

-- admini: gjithcka
drop policy if exists events_admin on public.events;
create policy events_admin on public.events for all
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- kontakti i organizatorit nuk lexohet nga publiku (vetem admini)
revoke select on public.events from anon;
grant select (id, title, category, city, venue, starts_at, ends_at, url, image_url, description, organizer, price, status, featured, created_at) on public.events to anon;
grant insert on public.events to anon;

select 'OK' as gati, (select count(*) from public.events) as evente;
