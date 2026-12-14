-- =====================================================================
-- TEMPULLI - Shikimet e perafërta te reklamave: vetem per adminin.
-- Faqja publike /reklamo/krijo merr vetem cmimet; shikimet dalin te dashboard-i.
-- Ekzekuto pas SQL 34. E sigurt per disa ekzekutime.
-- =====================================================================
create or replace function public.get_ad_offer()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'enabled', (select enabled from ad_shop_settings where id = 1),
    'prices', (select coalesce(jsonb_agg(jsonb_build_object('position', position, 'price_7', price_7, 'price_30', price_30)), '[]'::jsonb)
               from ad_prices where active)
  );
$$;
revoke all on function public.get_ad_offer() from public;
grant execute on function public.get_ad_offer() to anon, authenticated;

create or replace function public.get_ad_reach()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_from timestamptz := now() - interval '30 days';
  v_days numeric;
begin
  if coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') <> 'admin' then
    raise exception 'Nuk keni qasje';
  end if;
  select greatest(1, least(30, extract(epoch from (now() - min(created_at))) / 86400.0))
    into v_days from page_views where created_at >= v_from;
  v_days := coalesce(v_days, 1);
  return jsonb_build_object(
    'days', round(v_days, 1),
    'daily_home', (select round(count(*) / v_days) from page_views where created_at >= v_from and path in ('/', '')),
    'daily_all', (select round(count(*) / v_days) from page_views where created_at >= v_from),
    'clicks_30', (select coalesce(jsonb_object_agg(position, n), '{}'::jsonb) from (
        select b.position, count(*) as n from ad_events e join ad_banners b on b.id = e.banner_id
        where e.event_type = 'click' and e.created_at >= v_from group by 1) c)
  );
end $$;
revoke all on function public.get_ad_reach() from public, anon;
grant execute on function public.get_ad_reach() to authenticated;
