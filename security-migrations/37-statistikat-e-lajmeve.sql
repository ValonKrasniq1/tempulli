-- =====================================================================
-- TEMPULLI - Statistika te detajuara per lajmet dhe lexuesit (vetem admini)
--  * koha e leximit (sekonda) dhe sa e lexuan (% skrollim) per cdo lexim
--  * get_article_stats  – tabela e lajmeve per periudhen
--  * get_article_detail – nje lajm: burimet, pajisjet, qytetet, oret, ditet
--  * get_readers_overview – lexuesit: te rinj/te kthyer, seancat, qytetet, oret
-- Ekzekuto te Supabase -> SQL Editor -> Run. E sigurt per disa ekzekutime.
-- =====================================================================
alter table public.page_views add column if not exists read_seconds integer;
alter table public.page_views add column if not exists scroll_pct smallint;
create index if not exists page_views_session_path_idx on public.page_views (session_id, path, created_at desc);
create index if not exists page_views_created_idx on public.page_views (created_at desc);

-- 1) Shfletuesi dergon kohen e leximit kur lexuesi largohet nga lajmi
create or replace function public.track_read(p_session text, p_path text, p_seconds integer, p_scroll integer)
returns void language plpgsql volatile security definer set search_path = public as $$
declare v_id page_views.id%type;
begin
  if p_session is null or p_path is null or length(p_path) > 500 then return; end if;
  select id into v_id from page_views
   where session_id::text = p_session and path = p_path and created_at > now() - interval '3 hours'
   order by created_at desc limit 1;
  if v_id is null then return; end if;
  update page_views set
    read_seconds = greatest(coalesce(read_seconds, 0), least(greatest(coalesce(p_seconds, 0), 0), 3600)),
    scroll_pct   = greatest(coalesce(scroll_pct, 0), least(greatest(coalesce(p_scroll, 0), 0), 100))
  where id = v_id;
end $$;
revoke all on function public.track_read(text, text, integer, integer) from public;
grant execute on function public.track_read(text, text, integer, integer) to anon, authenticated;

create or replace function public.tp_is_admin() returns boolean language sql stable as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
$$;

create or replace function public.tp_source_label(s text, ref text) returns text language sql immutable as $$
  select case
    when lower(coalesce(s, '')) in ('ig', 'instagram') or ref ilike '%instagram%' then 'Instagram'
    when lower(coalesce(s, '')) in ('fb', 'facebook', 'meta') or ref ilike '%facebook%' or ref ilike '%fb.%' then 'Facebook / Meta'
    when ref ilike '%google%' or lower(coalesce(s, '')) like 'google%' then 'Google'
    when ref ilike '%tiktok%' or lower(coalesce(s, '')) like 'tiktok%' then 'TikTok'
    when ref ilike '%youtube%' then 'YouTube'
    when ref ilike '%tempulli%' then 'Brenda portalit'
    when coalesce(s, '') = '' or s ilike 'direct%' then 'Direkt'
    else initcap(s)
  end
$$;

-- 2) Tabela e lajmeve
create or replace function public.get_article_stats(p_from timestamptz, p_to timestamptz)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not tp_is_admin() then raise exception 'Nuk keni qasje'; end if;
  return coalesce((
    select jsonb_agg(row_to_json(t) order by t.views desc) from (
      select p.slug, p.title, p.category, p.created_at as published_at,
             count(*) as views,
             count(distinct v.visitor_id) as readers,
             round(avg(v.read_seconds) filter (where v.read_seconds > 0)) as avg_read,
             round(avg(v.scroll_pct) filter (where v.scroll_pct is not null)) as avg_scroll,
             round(100.0 * count(*) filter (where v.scroll_pct >= 75) / nullif(count(*) filter (where v.scroll_pct is not null), 0)) as finished_pct,
             round(100.0 * count(*) filter (where v.device_type ilike 'mob%' or v.device_type ilike 'tel%' or v.device_type ilike 'phone%') / count(*)) as mobile_pct,
             (select tp_source_label(v2.traffic_source, v2.referrer) from page_views v2
               where tp_path_slug(v2.path) = p.slug and v2.created_at >= p_from and v2.created_at < p_to
               group by 1 order by count(*) desc limit 1) as top_source
        from page_views v
        join posts p on p.slug = tp_path_slug(v.path)
       where v.created_at >= p_from and v.created_at < p_to
       group by p.slug, p.title, p.category, p.created_at
       order by count(*) desc
       limit 300
    ) t), '[]'::jsonb);
end $$;

-- 3) Detajet e nje lajmi
create or replace function public.get_article_detail(p_slug text, p_from timestamptz, p_to timestamptz)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare res jsonb;
begin
  if not tp_is_admin() then raise exception 'Nuk keni qasje'; end if;
  create temp table if not exists _av on commit drop as select * from page_views limit 0;
  truncate _av;
  insert into _av select * from page_views where tp_path_slug(path) = p_slug and created_at >= p_from and created_at < p_to;

  select jsonb_build_object(
    'views', (select count(*) from _av),
    'readers', (select count(distinct visitor_id) from _av),
    'avg_read', (select round(avg(read_seconds)) from _av where read_seconds > 0),
    'avg_scroll', (select round(avg(scroll_pct)) from _av where scroll_pct is not null),
    'returning', (select count(distinct a.visitor_id) from _av a where exists (
        select 1 from page_views o where o.visitor_id = a.visitor_id and o.created_at < (select min(created_at) from _av b where b.visitor_id = a.visitor_id))),
    'sources', (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc), '[]') from (select tp_source_label(traffic_source, referrer) k, count(*) n from _av group by 1) x),
    'devices', (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc), '[]') from (select coalesce(nullif(device_type, ''), 'Tjetër') k, count(*) n from _av group by 1) x),
    'os', (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc), '[]') from (select coalesce(nullif(operating_system, ''), 'Tjetër') k, count(*) n from _av group by 1) x),
    'countries', (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc), '[]') from (select coalesce(nullif(country, ''), '?') k, count(*) n from _av group by 1 order by 2 desc limit 12) x),
    'cities', (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc), '[]') from (select coalesce(nullif(city, ''), '?') k, count(*) n from _av group by 1 order by 2 desc limit 15) x),
    'campaigns', (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc), '[]') from (select utm_campaign k, count(*) n from _av where coalesce(utm_campaign, '') <> '' group by 1 order by 2 desc limit 10) x),
    'hours', (select jsonb_agg(coalesce(c.n, 0) order by h.h) from generate_series(0, 23) h(h)
               left join (select extract(hour from created_at at time zone 'Europe/Belgrade')::int hh, count(*) n from _av group by 1) c on c.hh = h.h),
    'days', (select coalesce(jsonb_agg(jsonb_build_object('d', d, 'n', n) order by d), '[]') from (
               select to_char(created_at at time zone 'Europe/Belgrade', 'YYYY-MM-DD') d, count(*) n from _av group by 1) x),
    'scroll', (select jsonb_build_object(
               'p25', count(*) filter (where scroll_pct >= 25), 'p50', count(*) filter (where scroll_pct >= 50),
               'p75', count(*) filter (where scroll_pct >= 75), 'p100', count(*) filter (where scroll_pct >= 95),
               'measured', count(*) filter (where scroll_pct is not null)) from _av)
  ) into res;
  return res;
end $$;

-- 4) Lexuesit ne pergjithesi
create or replace function public.get_readers_overview(p_from timestamptz, p_to timestamptz)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare res jsonb;
begin
  if not tp_is_admin() then raise exception 'Nuk keni qasje'; end if;
  with v as (select * from page_views where created_at >= p_from and created_at < p_to),
  firsts as (select visitor_id, min(created_at) f from page_views group by visitor_id),
  sess as (select session_id, count(*) n, extract(epoch from max(created_at) - min(created_at)) + coalesce(max(read_seconds), 0) dur from v group by session_id)
  select jsonb_build_object(
    'visitors', (select count(distinct visitor_id) from v),
    'new_visitors', (select count(distinct v.visitor_id) from v join firsts f using (visitor_id) where f.f >= p_from),
    'sessions', (select count(*) from sess),
    'pages_per_session', (select round(avg(n)::numeric, 1) from sess),
    'avg_session_sec', (select round(avg(least(dur, 3600))) from sess),
    'avg_read', (select round(avg(read_seconds)) from v where read_seconds > 0),
    'cities', (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc), '[]') from (
        select coalesce(nullif(city, ''), '?') || coalesce(' · ' || nullif(country, ''), '') k, count(distinct visitor_id) n from v group by 1 order by 2 desc limit 15) x),
    'sources', (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc), '[]') from (
        select tp_source_label(traffic_source, referrer) k, count(distinct visitor_id) n from v group by 1 order by 2 desc limit 10) x),
    'heat', (select coalesce(jsonb_agg(jsonb_build_object('d', d, 'h', h, 'n', n)), '[]') from (
        select extract(isodow from created_at at time zone 'Europe/Belgrade')::int d,
               extract(hour from created_at at time zone 'Europe/Belgrade')::int h, count(*) n from v group by 1, 2) x)
  ) into res;
  return res;
end $$;

revoke all on function public.get_article_stats(timestamptz, timestamptz) from public, anon;
revoke all on function public.get_article_detail(text, timestamptz, timestamptz) from public, anon;
revoke all on function public.get_readers_overview(timestamptz, timestamptz) from public, anon;
grant execute on function public.get_article_stats(timestamptz, timestamptz) to authenticated;
grant execute on function public.get_article_detail(text, timestamptz, timestamptz) to authenticated;
grant execute on function public.get_readers_overview(timestamptz, timestamptz) to authenticated;
