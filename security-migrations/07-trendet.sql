-- =====================================================================
-- TEMPULLI - "Trendet": cfare po lexohet tani (vetem per adminin)
-- Ekzekuto te Supabase -> SQL Editor -> Run. E sigurt per disa ekzekutime.
-- =====================================================================
create index if not exists page_views_created_idx on public.page_views (created_at);

create or replace function public.get_trends(p_hours integer default 24)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_h integer := greatest(1, least(coalesce(p_hours, 24), 720));
  v_now timestamptz := now();
  v_from timestamptz := now() - make_interval(hours => greatest(1, least(coalesce(p_hours, 24), 720)));
  v_prev timestamptz := now() - make_interval(hours => 2 * greatest(1, least(coalesce(p_hours, 24), 720)));
  result jsonb;
begin
  if coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') <> 'admin' then
    raise exception 'Nuk keni qasje';
  end if;

  with cur as (
    select * from page_views where created_at > v_from and created_at <= v_now
  ),
  prev as (
    select path from page_views where created_at > v_prev and created_at <= v_from
  ),
  art as (
    select path, count(*) as v, count(distinct visitor_id) as u
    from cur where path like '/article/%' group by path
  ),
  prevc as (
    select path, count(*) as v from prev where path like '/article/%' group by path
  ),
  joined as (
    select a.path, a.v, a.u, coalesce(p.v, 0) as pv, po.title, po.category, po.image_url
    from art a
    left join prevc p using (path)
    left join lateral (
      select title, category, image_url from posts
      where slug = substring(a.path from 10)
      order by created_at desc limit 1
    ) po on true
  )
  select jsonb_build_object(
    'hours', v_h,
    'views', (select count(*) from cur),
    'visitors', (select count(distinct visitor_id) from cur),
    'prev_views', (select count(*) from prev),
    'top', coalesce((select jsonb_agg(to_jsonb(x)) from (
        select path, title, category, image_url, v as views, u as visitors, pv as prev_views
        from joined order by v desc limit 15) x), '[]'::jsonb),
    'rising', coalesce((select jsonb_agg(to_jsonb(x)) from (
        select path, title, category, v as views, pv as prev_views
        from joined where v >= 5 and v > pv
        order by (v::numeric / greatest(pv, 1)) desc, v desc limit 8) x), '[]'::jsonb),
    'categories', coalesce((select jsonb_agg(to_jsonb(x)) from (
        select coalesce(category, 'Pa kategori') as category, sum(v) as views, count(*) as articles
        from joined group by 1 order by 2 desc limit 10) x), '[]'::jsonb),
    'sources', coalesce((select jsonb_agg(to_jsonb(x)) from (
        select coalesce(traffic_source, 'Direct') as source, count(*) as views
        from cur group by 1 order by 2 desc limit 8) x), '[]'::jsonb),
    'cities', coalesce((select jsonb_agg(to_jsonb(x)) from (
        select coalesce(city, '—') as city, coalesce(country, '') as country, count(*) as views
        from cur where city is not null group by 1, 2 order by 3 desc limit 10) x), '[]'::jsonb),
    'devices', coalesce((select jsonb_agg(to_jsonb(x)) from (
        select coalesce(device_type, 'tjeter') as device, count(*) as views
        from cur group by 1 order by 2 desc) x), '[]'::jsonb)
  ) into result;

  return result;
end $$;
revoke all on function public.get_trends(integer) from public, anon;
grant execute on function public.get_trends(integer) to authenticated;

select '✅ Gati - Trendet jane aktive' as rezultati;
