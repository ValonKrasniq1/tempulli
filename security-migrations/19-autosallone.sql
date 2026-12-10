-- 19: Autosallonet + fushat e veturave
-- Ekzekutoje te Supabase -> SQL Editor -> Run. Eshte e sigurt edhe nese e ekzekuton dy here.

create table if not exists public.autosallone (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 80),
  slug text not null unique,
  city text not null,
  address text,
  phone text not null,
  whatsapp boolean not null default true,
  hours text,
  description text,
  logo_path text,
  maps_url text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

alter table public.autosallone enable row level security;

-- Kushdo i sheh autosallonet e miratuara; pronari sheh te vetin
drop policy if exists "autosallone_select" on public.autosallone;
create policy "autosallone_select" on public.autosallone for select
  using (status = 'approved' or user_id = auth.uid() or (auth.jwt()->'app_metadata'->>'role') = 'admin');

-- Regjistrimi: vetem per vete dhe vetem si "pending" (e miraton admini)
drop policy if exists "autosallone_insert" on public.autosallone;
create policy "autosallone_insert" on public.autosallone for insert
  with check (user_id = auth.uid() and status = 'pending');

-- Pronari e ndryshon profilin, por nuk mund ta miratoje vete
drop policy if exists "autosallone_update_owner" on public.autosallone;
create policy "autosallone_update_owner" on public.autosallone for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and status = 'pending');

-- Admini i miraton / refuzon
drop policy if exists "autosallone_admin" on public.autosallone;
create policy "autosallone_admin" on public.autosallone for all
  using ((auth.jwt()->'app_metadata'->>'role') = 'admin')
  with check ((auth.jwt()->'app_metadata'->>'role') = 'admin');

-- Fushat e veturave dhe lidhja me autosallonin
alter table public.marketplace_listings add column if not exists dealer_id uuid references public.autosallone(id) on delete set null;
alter table public.marketplace_listings add column if not exists car_make text;
alter table public.marketplace_listings add column if not exists car_model text;
alter table public.marketplace_listings add column if not exists car_year int;
alter table public.marketplace_listings add column if not exists car_km int;
alter table public.marketplace_listings add column if not exists car_fuel text;
alter table public.marketplace_listings add column if not exists car_gearbox text;

create index if not exists marketplace_listings_dealer_idx on public.marketplace_listings(dealer_id);

-- Siguria: askush s'mund ta vendose shenjen "✓ Autosallon" ne veture te huaj.
-- Nese dealer_id s'i perket perdoruesit qe e publikon, hiqet automatikisht.
create or replace function public.check_listing_dealer() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.dealer_id is not null and not exists (
    select 1 from public.autosallone a where a.id = new.dealer_id and a.user_id = new.user_id and a.status = 'approved'
  ) then
    new.dealer_id := null;
  end if;
  return new;
end $$;

drop trigger if exists trg_check_listing_dealer on public.marketplace_listings;
create trigger trg_check_listing_dealer before insert or update of dealer_id, user_id on public.marketplace_listings
  for each row execute function public.check_listing_dealer();
