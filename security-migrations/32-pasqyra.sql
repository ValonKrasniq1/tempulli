-- =====================================================================
-- TEMPULLI - Pasqyra e dashboard-it: leximet sot sipas ores, krahasimi me djeshen,
-- klikimet e reklamave dhe leximet e lajmeve te sotme (vetem per adminin).
-- Ekzekuto te Supabase -> SQL Editor -> Run. E sigurt per disa ekzekutime.
-- =====================================================================
create or replace function public.get_overview()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_now timestamptz := now();
  v_day timestamptz := date_trunc('day', now() at time zone 'Europe/Belgrade') at time zone 'Europe/Belgrade';
  v_yday timestamptz := v_day - interval '1 day';
  v_ynow timestamptz := now() - interval '1 day';
  result jsonb;
begin
  if coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') <> 'admin' then
    raise exception 'Nuk keni qasje';
  end if;

  select jsonb_build_object(
    'views_today', (select count(*) from page_views where created_at >= v_day),
    'uniq_today', (select count(distinct visitor_id) from page_views where created_at >= v_day),
    'views_yday', (select count(*) from page_views where created_at >= v_yday and created_at < v_ynow),
    'uniq_yday', (select count(distinct visitor_id) from page_views where created_at >= v_yday and created_at < v_ynow),
    'clicks_today', (select count(*) from ad_events where event_type = 'click' and created_at >= v_day),
    'clicks_yday', (select count(*) from ad_events where event_type = 'click' and created_at >= v_yday and created_at < v_ynow),
    'hours', (
      select coalesce(jsonb_agg(coalesce(c.n, 0) order by h.h), '[]'::jsonb)
      from generate_series(0, 23) h(h)
      left join (
        select extract(hour from created_at at time zone 'Europe/Belgrade')::int as h, count(*) as n
        from page_views where created_at >= v_day group by 1
      ) c on c.h = h.h
    ),
    'hours_yday', (
      select coalesce(jsonb_agg(coalesce(c.n, 0) order by h.h), '[]'::jsonb)
      from generate_series(0, 23) h(h)
      left join (
        select extract(hour from created_at at time zone 'Europe/Belgrade')::int as h, count(*) as n
        from page_views where created_at >= v_yday and created_at < v_day group by 1
      ) c on c.h = h.h
    ),
    'slugs', (
      select coalesce(jsonb_object_agg(slug, n), '{}'::jsonb) from (
        select tp_path_slug(path) as slug, count(*) as n
        from page_views where created_at >= v_day
        group by 1 order by 2 desc limit 200
      ) s where slug is not null
    )
  ) into result;
  return result;
end $$;

revoke all on function public.get_overview() from public, anon;
grant execute on function public.get_overview() to authenticated;
