-- 20: Tempulli Tech – Partnerët (servise, mobile shop...), Tech Shop dhe Tempulli+ (eventet, podcastet)
-- Ekzekutoje te Supabase -> SQL Editor -> Run. Eshte e sigurt edhe nese e ekzekuton dy here.

-- ========== PARTNERET TECH ==========
create table if not exists public.tech_partners (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 80),
  slug text not null unique,
  kind text not null default 'Mobile shop',
  city text not null,
  address text,
  phone text not null,
  whatsapp boolean not null default true,
  hours text,
  services text,
  description text,
  logo_path text,
  maps_url text,
  featured boolean not null default false,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);
alter table public.tech_partners enable row level security;

drop policy if exists "tech_partners_select" on public.tech_partners;
create policy "tech_partners_select" on public.tech_partners for select
  using (status = 'approved' or user_id = auth.uid() or (auth.jwt()->'app_metadata'->>'role') = 'admin');

drop policy if exists "tech_partners_insert" on public.tech_partners;
create policy "tech_partners_insert" on public.tech_partners for insert
  with check (user_id = auth.uid() and status = 'pending' and featured = false);

-- Pronari e ndryshon profilin; s'mund ta miratoje vete as ta beje "te rekomanduar"
drop policy if exists "tech_partners_update_owner" on public.tech_partners;
create policy "tech_partners_update_owner" on public.tech_partners for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and status = 'pending' and featured = false);

drop policy if exists "tech_partners_admin" on public.tech_partners;
create policy "tech_partners_admin" on public.tech_partners for all
  using ((auth.jwt()->'app_metadata'->>'role') = 'admin')
  with check ((auth.jwt()->'app_metadata'->>'role') = 'admin');

-- ========== TECH SHOP (produktet e partnereve) ==========
create table if not exists public.tech_products (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.tech_partners(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 3 and 120),
  category text not null,
  brand text,
  condition text not null default 'I ri' check (condition in ('I ri','I përdorur','I rinovuar')),
  warranty text,
  price numeric(10,2),
  description text check (description is null or char_length(description) <= 2000),
  image_paths text[] not null default '{}',
  featured boolean not null default false,
  status text not null default 'active' check (status in ('active','hidden','sold')),
  created_at timestamptz not null default now()
);
create index if not exists tech_products_partner_idx on public.tech_products(partner_id);
create index if not exists tech_products_created_idx on public.tech_products(created_at desc);
alter table public.tech_products enable row level security;

-- Kushdo sheh produktet aktive te partnereve te miratuar
drop policy if exists "tech_products_select" on public.tech_products;
create policy "tech_products_select" on public.tech_products for select
  using (
    (status = 'active' and exists (select 1 from public.tech_partners p where p.id = partner_id and p.status = 'approved'))
    or user_id = auth.uid()
    or (auth.jwt()->'app_metadata'->>'role') = 'admin'
  );

-- Vetem partneri i miratuar shton produkte ne dyqanin e vet
drop policy if exists "tech_products_insert" on public.tech_products;
create policy "tech_products_insert" on public.tech_products for insert
  with check (
    user_id = auth.uid() and featured = false
    and exists (select 1 from public.tech_partners p where p.id = partner_id and p.user_id = auth.uid() and p.status = 'approved')
  );

drop policy if exists "tech_products_update_owner" on public.tech_products;
create policy "tech_products_update_owner" on public.tech_products for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and featured = false);

drop policy if exists "tech_products_delete_owner" on public.tech_products;
create policy "tech_products_delete_owner" on public.tech_products for delete using (user_id = auth.uid());

drop policy if exists "tech_products_admin" on public.tech_products;
create policy "tech_products_admin" on public.tech_products for all
  using ((auth.jwt()->'app_metadata'->>'role') = 'admin')
  with check ((auth.jwt()->'app_metadata'->>'role') = 'admin');

-- Limiti falas: 10 produkte aktive per partner (admini mund ta ndryshoje me vone per paketat me pagese)
alter table public.tech_partners add column if not exists product_limit int not null default 10;

create or replace function public.check_tech_product_limit() returns trigger
language plpgsql security definer set search_path = public as $$
declare lim int; cnt int;
begin
  if (auth.jwt()->'app_metadata'->>'role') = 'admin' then return new; end if;
  select product_limit into lim from public.tech_partners where id = new.partner_id;
  select count(*) into cnt from public.tech_products where partner_id = new.partner_id and status = 'active' and id <> new.id;
  if new.status = 'active' and cnt >= coalesce(lim, 10) then
    raise exception 'Limiti falas: % produkte aktive. Na kontaktoni për paketën Partner.', coalesce(lim, 10);
  end if;
  return new;
end $$;

drop trigger if exists trg_tech_product_limit on public.tech_products;
create trigger trg_tech_product_limit before insert or update of status on public.tech_products
  for each row execute function public.check_tech_product_limit();

-- Pronari s'mund ta ndryshoje vete limitin
drop policy if exists "tech_partners_update_owner" on public.tech_partners;
create policy "tech_partners_update_owner" on public.tech_partners for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and status = 'pending' and featured = false and product_limit = 10);

-- ========== TEMPULLI+ (eventet dhe podcastet; i shton vetem admini) ==========
create table if not exists public.tempulli_plus (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('event','podcast')),
  title text not null,
  place text,
  starts_at timestamptz,
  url text,
  image_url text,
  description text,
  published boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.tempulli_plus enable row level security;

drop policy if exists "tempulli_plus_select" on public.tempulli_plus;
create policy "tempulli_plus_select" on public.tempulli_plus for select
  using (published = true or (auth.jwt()->'app_metadata'->>'role') = 'admin');

drop policy if exists "tempulli_plus_admin" on public.tempulli_plus;
create policy "tempulli_plus_admin" on public.tempulli_plus for all
  using ((auth.jwt()->'app_metadata'->>'role') = 'admin')
  with check ((auth.jwt()->'app_metadata'->>'role') = 'admin');
