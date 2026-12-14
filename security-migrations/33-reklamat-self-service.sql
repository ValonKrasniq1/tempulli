-- =====================================================================
-- TEMPULLI - Reklamat self-service (/reklamo/krijo)
-- Bizneset dergojne kerkese + baner; pagesa me transferte bankare.
-- Kur admini e shenon "Miratuar" + "Paguar", krijohet vete rreshti te ad_banners.
-- Ekzekuto te Supabase -> SQL Editor -> Run. E sigurt per disa ekzekutime.
-- =====================================================================

-- 1) Cilesimet e sherbimit (nje rresht) ---------------------------------
create table if not exists public.ad_shop_settings (
  id int primary key default 1 check (id = 1),
  enabled boolean not null default false,
  beneficiary text not null default 'Valon Krasniqi',
  iban text not null default '',
  bank text not null default '',
  note text not null default '',
  updated_at timestamptz not null default now()
);
insert into public.ad_shop_settings (id) values (1) on conflict do nothing;

-- 2) Cmimet per pozicion (7 dhe 30 dite) -------------------------------
create table if not exists public.ad_prices (
  position text primary key,
  price_7 numeric(10,2) not null default 0,
  price_30 numeric(10,2) not null default 0,
  active boolean not null default false,
  updated_at timestamptz not null default now()
);
insert into public.ad_prices (position, price_7, price_30, active) values
  ('billboard', 60, 180, true), ('hero', 40, 120, true), ('sidebar', 35, 100, true),
  ('latest-news', 30, 90, true), ('footer', 20, 60, true), ('sticky-mobile', 45, 140, true),
  ('skin-left', 50, 150, false), ('skin-right', 50, 150, false)
on conflict (position) do nothing;

-- 3) Kerkesat ----------------------------------------------------------
create sequence if not exists public.ad_request_seq;
create table if not exists public.ad_requests (
  id uuid primary key default gen_random_uuid(),
  order_no text unique not null,
  position text not null references public.ad_prices(position),
  business_name text not null,
  phone text not null,
  email text not null,
  link_url text not null,
  image_url text not null,
  mobile_image_url text,
  start_date date not null,
  end_date date not null,
  days int not null,
  price numeric(10,2) not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  paid_at timestamptz,
  banner_id bigint,
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists ad_requests_status_idx on public.ad_requests (status, created_at desc);

-- 4) RLS: vetem admini lexon/ndryshon; publiku vetem permes funksioneve --
alter table public.ad_shop_settings enable row level security;
alter table public.ad_prices enable row level security;
alter table public.ad_requests enable row level security;

drop policy if exists ad_shop_settings_admin on public.ad_shop_settings;
create policy ad_shop_settings_admin on public.ad_shop_settings for all to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists ad_prices_admin on public.ad_prices;
create policy ad_prices_admin on public.ad_prices for all to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists ad_requests_admin on public.ad_requests;
create policy ad_requests_admin on public.ad_requests for all to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- 5) Llogaritja e cmimit: sa me shume blloqe 30-ditore, pjesa tjeter me javë
create or replace function public.tp_ad_price(p_position text, p_days int)
returns numeric language sql stable security definer set search_path = public as $$
  select (p_days / 30) * price_30
       + least(price_30, ceil((p_days % 30) / 7.0) * price_7)
  from ad_prices where position = p_position;
$$;

-- 6) Oferta publike: cmimet + shikimet mesatare ditore (30 ditet e fundit)
create or replace function public.get_ad_offer()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_from timestamptz := now() - interval '30 days';
begin
  return jsonb_build_object(
    'enabled', (select enabled from ad_shop_settings where id = 1),
    'prices', (select coalesce(jsonb_agg(jsonb_build_object('position', position, 'price_7', price_7, 'price_30', price_30)), '[]'::jsonb)
               from ad_prices where active),
    'daily_home', (select round(count(*) / 30.0) from page_views where created_at >= v_from and path in ('/', '')),
    'daily_all', (select round(count(*) / 30.0) from page_views where created_at >= v_from)
  );
end $$;
revoke all on function public.get_ad_offer() from public;
grant execute on function public.get_ad_offer() to anon, authenticated;

-- 7) Dergimi i kerkeses (publik) – kthen faturen ------------------------
create or replace function public.submit_ad_request(
  p_position text, p_business text, p_phone text, p_email text, p_link text,
  p_image text, p_mobile_image text, p_start date, p_end date)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  s ad_shop_settings;
  v_days int;
  v_price numeric;
  v_no text;
  v_prefix text := '/storage/v1/object/public/ad-requests/';
begin
  select * into s from ad_shop_settings where id = 1;
  if not coalesce(s.enabled, false) then raise exception 'Shërbimi i reklamave është i mbyllur për momentin'; end if;
  if not exists (select 1 from ad_prices where position = p_position and active) then raise exception 'Pozicioni nuk është në shitje'; end if;
  if length(trim(coalesce(p_business,''))) < 2 or length(p_business) > 120 then raise exception 'Shkruaj emrin e biznesit'; end if;
  if coalesce(p_phone,'') !~ '^[0-9+ ()-]{6,20}$' then raise exception 'Numri i telefonit nuk është i saktë'; end if;
  if coalesce(p_email,'') !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(p_email) > 160 then raise exception 'Email-i nuk është i saktë'; end if;
  if coalesce(p_link,'') !~* '^https?://[^\s]+$' or length(p_link) > 500 then raise exception 'Linku duhet të fillojë me https://'; end if;
  if position(v_prefix in coalesce(p_image,'')) = 0 then raise exception 'Ngarko foton e banerit'; end if;
  if p_mobile_image is not null and position(v_prefix in p_mobile_image) = 0 then raise exception 'Foto e telefonit nuk është e vlefshme'; end if;
  if p_start is null or p_end is null or p_start < (now() at time zone 'Europe/Belgrade')::date then raise exception 'Data e fillimit nuk mund të jetë në të kaluarën'; end if;
  v_days := p_end - p_start + 1;
  if v_days < 7 or v_days > 365 then raise exception 'Kohëzgjatja duhet të jetë 7 deri në 365 ditë'; end if;
  if (select count(*) from ad_requests where lower(email) = lower(p_email) and status = 'pending' and created_at > now() - interval '1 day') >= 5 then
    raise exception 'Keni shumë kërkesa në pritje. Na kontaktoni.';
  end if;

  v_price := tp_ad_price(p_position, v_days);
  v_no := 'R' || to_char(now(), 'YY') || '-' || lpad(nextval('ad_request_seq')::text, 4, '0');

  insert into ad_requests (order_no, position, business_name, phone, email, link_url, image_url, mobile_image_url, start_date, end_date, days, price)
  values (v_no, p_position, trim(p_business), trim(p_phone), lower(trim(p_email)), trim(p_link), p_image, nullif(p_mobile_image,''), p_start, p_end, v_days, v_price);

  return jsonb_build_object('order_no', v_no, 'price', v_price, 'days', v_days,
    'beneficiary', s.beneficiary, 'iban', s.iban, 'bank', s.bank, 'note', s.note);
end $$;
revoke all on function public.submit_ad_request(text,text,text,text,text,text,text,date,date) from public;
grant execute on function public.submit_ad_request(text,text,text,text,text,text,text,date,date) to anon, authenticated;

-- 8) Miratuar + Paguar => krijohet baneri vete --------------------------
create or replace function public.tp_ad_request_to_banner()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_id bigint;
begin
  new.updated_at := now();
  if new.status = 'approved' and new.paid_at is not null and new.banner_id is null then
    insert into ad_banners (title, position, image_url, mobile_image_url, link_url, is_active, is_exclusive,
      duration_seconds, sort_order, desktop_height, mobile_height, start_date, end_date, client_name, created_at, updated_at)
    values (new.business_name || ' · ' || new.order_no, new.position, new.image_url, new.mobile_image_url, new.link_url,
      true, false, 10, 0,
      case new.position when 'sidebar' then 600 when 'sticky-mobile' then 0 when 'skin-left' then 900 when 'skin-right' then 900 when 'latest-news' then 250 else 200 end,
      case new.position when 'sidebar' then 600 when 'sticky-mobile' then 100 else 300 end,
      (new.start_date::timestamp at time zone 'Europe/Belgrade'),
      ((new.end_date + 1)::timestamp at time zone 'Europe/Belgrade'),
      new.business_name, now(), now())
    returning id into v_id;
    new.banner_id := v_id;
  end if;
  return new;
end $$;
drop trigger if exists ad_request_to_banner on public.ad_requests;
create trigger ad_request_to_banner before update on public.ad_requests
  for each row execute function public.tp_ad_request_to_banner();

-- 9) Storage: bucket i vecante per fotot e klienteve (max 3 MB, vetem foto)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ad-requests', 'ad-requests', true, 3145728, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 3145728,
  allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists ad_requests_public_upload on storage.objects;
create policy ad_requests_public_upload on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'ad-requests' and (storage.foldername(name))[1] = 'uploads');

drop policy if exists ad_requests_admin_delete on storage.objects;
create policy ad_requests_admin_delete on storage.objects for delete to authenticated
  using (bucket_id = 'ad-requests' and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');
