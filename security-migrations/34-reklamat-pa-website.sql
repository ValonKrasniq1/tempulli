-- =====================================================================
-- TEMPULLI - Reklamat pa website: linku opsional (Instagram, Facebook,
-- WhatsApp, thirrje tel: ose pa link). Ekzekuto pas SQL 33.
-- =====================================================================
alter table public.ad_requests alter column link_url drop not null;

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
  p_link := nullif(trim(coalesce(p_link,'')), '');
  if p_link is not null and (p_link !~* '^(https?://[^\s]+|tel:\+?[0-9]{6,15})$' or length(p_link) > 500) then raise exception 'Linku nuk është i saktë'; end if;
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
  values (v_no, p_position, trim(p_business), trim(p_phone), lower(trim(p_email)), p_link, p_image, nullif(p_mobile_image,''), p_start, p_end, v_days, v_price);

  return jsonb_build_object('order_no', v_no, 'price', v_price, 'days', v_days,
    'beneficiary', s.beneficiary, 'iban', s.iban, 'bank', s.bank, 'note', s.note);
end $$;
revoke all on function public.submit_ad_request(text,text,text,text,text,text,text,date,date) from public;
grant execute on function public.submit_ad_request(text,text,text,text,text,text,text,date,date) to anon, authenticated;


-- Shikimet e perafërta: mesatarja ditore me ditet REALE te te dhenave
-- (jo gjithmone /30 – pas resetimit te statistikave numrat dilnin shume te uleta).
create or replace function public.get_ad_offer()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_from timestamptz := now() - interval '30 days';
  v_days numeric;
begin
  select greatest(1, least(30, extract(epoch from (now() - min(created_at))) / 86400.0))
    into v_days from page_views where created_at >= v_from;
  v_days := coalesce(v_days, 1);
  return jsonb_build_object(
    'enabled', (select enabled from ad_shop_settings where id = 1),
    'prices', (select coalesce(jsonb_agg(jsonb_build_object('position', position, 'price_7', price_7, 'price_30', price_30)), '[]'::jsonb)
               from ad_prices where active),
    'daily_home', (select round(count(*) / v_days) from page_views where created_at >= v_from and path in ('/', '')),
    'daily_all', (select round(count(*) / v_days) from page_views where created_at >= v_from)
  );
end $$;
revoke all on function public.get_ad_offer() from public;
grant execute on function public.get_ad_offer() to anon, authenticated;
