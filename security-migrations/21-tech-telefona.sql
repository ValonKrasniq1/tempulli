-- 21: Tempulli Tech – databaza e telefonave (si GSMArena): specifikat, krahasimi, "ku ta blesh"
-- Ekzekutoje te Supabase -> SQL Editor -> Run. E sigurt edhe nese e ekzekuton dy here.

create table if not exists public.tech_devices (
  id uuid primary key default gen_random_uuid(),
  brand text not null,
  model text not null,
  slug text not null unique,
  image_url text,
  released text,
  price_eur numeric(10,2),
  os text,
  display_size numeric(4,2),
  display_type text,
  resolution text,
  refresh_hz int,
  chipset text,
  ram_gb text,
  storage text,
  main_camera text,
  front_camera text,
  battery_mah int,
  charging text,
  weight_g int,
  has_5g boolean not null default true,
  popularity int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists tech_devices_brand_idx on public.tech_devices(brand);
alter table public.tech_devices enable row level security;

drop policy if exists "tech_devices_select" on public.tech_devices;
create policy "tech_devices_select" on public.tech_devices for select
  using (published = true or (auth.jwt()->'app_metadata'->>'role') = 'admin');

drop policy if exists "tech_devices_admin" on public.tech_devices;
create policy "tech_devices_admin" on public.tech_devices for all
  using ((auth.jwt()->'app_metadata'->>'role') = 'admin')
  with check ((auth.jwt()->'app_metadata'->>'role') = 'admin');

-- Shikimet (per "Më të kërkuarit"): kushdo mund ta rrise numrin vetem me 1, pa e ndryshuar tjeter
create or replace function public.tech_device_view(d_slug text) returns void
language sql security definer set search_path = public as $$
  update public.tech_devices set popularity = popularity + 1 where slug = d_slug and published = true;
$$;
revoke all on function public.tech_device_view(text) from public;
grant execute on function public.tech_device_view(text) to anon, authenticated;

-- Telefonat e pare (kontrolloji dhe plotesoji te Admin -> Tech -> Telefonat; foto shto vete)
insert into public.tech_devices (brand, model, slug, released, os, display_size, display_type, resolution, refresh_hz, chipset, ram_gb, storage, main_camera, front_camera, battery_mah, weight_g) values
('Apple','iPhone 16','apple-iphone-16','Shtator 2024','iOS 18',6.1,'OLED Super Retina XDR','2556×1179',60,'Apple A18','8','128 / 256 / 512 GB','48 MP + 12 MP ultra-wide','12 MP',3561,170),
('Apple','iPhone 16 Pro','apple-iphone-16-pro','Shtator 2024','iOS 18',6.3,'OLED Super Retina XDR','2622×1206',120,'Apple A18 Pro','8','128 GB – 1 TB','48 MP + 48 MP ultra-wide + 12 MP 5x','12 MP',3582,199),
('Apple','iPhone 16 Pro Max','apple-iphone-16-pro-max','Shtator 2024','iOS 18',6.9,'OLED Super Retina XDR','2868×1320',120,'Apple A18 Pro','8','256 GB – 1 TB','48 MP + 48 MP ultra-wide + 12 MP 5x','12 MP',4685,227),
('Apple','iPhone 15','apple-iphone-15','Shtator 2023','iOS 17',6.1,'OLED Super Retina XDR','2556×1179',60,'Apple A16 Bionic','6','128 / 256 / 512 GB','48 MP + 12 MP ultra-wide','12 MP',3349,171),
('Samsung','Galaxy S25','samsung-galaxy-s25','Shkurt 2025','Android 15, One UI 7',6.2,'Dynamic AMOLED 2X','2340×1080',120,'Snapdragon 8 Elite for Galaxy','12','128 / 256 / 512 GB','50 MP + 12 MP ultra-wide + 10 MP 3x','12 MP',4000,162),
('Samsung','Galaxy S25 Ultra','samsung-galaxy-s25-ultra','Shkurt 2025','Android 15, One UI 7',6.9,'Dynamic AMOLED 2X','3120×1440',120,'Snapdragon 8 Elite for Galaxy','12','256 GB – 1 TB','200 MP + 50 MP ultra-wide + 10 MP 3x + 50 MP 5x','12 MP',5000,218),
('Samsung','Galaxy A55','samsung-galaxy-a55','Mars 2024','Android 14, One UI 6.1',6.6,'Super AMOLED','2340×1080',120,'Exynos 1480','8','128 / 256 GB','50 MP + 12 MP ultra-wide + 5 MP macro','32 MP',5000,213),
('Google','Pixel 9','google-pixel-9','Gusht 2024','Android 14',6.3,'OLED Actua','2424×1080',120,'Google Tensor G4','12','128 / 256 GB','50 MP + 48 MP ultra-wide','10.5 MP',4700,198),
('Google','Pixel 9 Pro','google-pixel-9-pro','Gusht 2024','Android 14',6.3,'LTPO OLED Super Actua','2856×1280',120,'Google Tensor G4','16','128 GB – 1 TB','50 MP + 48 MP ultra-wide + 48 MP 5x','42 MP',4700,199),
('Xiaomi','Redmi Note 13 Pro','xiaomi-redmi-note-13-pro','Janar 2024','Android 13, MIUI 14',6.67,'AMOLED','2712×1220',120,'Snapdragon 7s Gen 2','8 / 12','256 / 512 GB','200 MP + 8 MP ultra-wide + 2 MP macro','16 MP',5100,187)
on conflict (slug) do nothing;
