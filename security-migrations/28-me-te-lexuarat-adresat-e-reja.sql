-- =====================================================================
-- 28: "Më të lexuarat" dhe "Trendet" pas ndryshimit të adresave të lajmeve
--     Lajmet tani janë te /emri-i-lajmit (më parë /article/emri-i-lajmit).
--     Funksionet numërojnë të dyja format bashkë.
-- Ekzekuto te Supabase -> SQL Editor -> Run. E sigurt për disa ekzekutime.
-- =====================================================================

-- "/article/emri?x=1" ose "/emri" -> "emri"
create or replace function public.tp_path_slug(p text)
returns text language sql immutable as $$
  select nullif(split_part(regexp_replace(split_part(coalesce(p, ''), '?', 1), '^/(article/)?', ''), '/', 1), '')
$$;

create or replace function public.get_most_read(p_hours integer default 24, p_limit integer default 6)
returns table (slug text, views bigint)
language plpgsql stable security definer set search_path = public as $$
declare
  v_limit integer := greatest(1, least(coalesce(p_limit, 6), 10));
  v_hours integer := greatest(1, least(coalesce(p_hours, 24), 168));
  v_found integer;
begin
  -- Nese ne 24 oret e fundit ka pak lexime, zgjerohet deri ne 7 dite.
  loop
    select count(distinct s.slug) into v_found
    from (select tp_path_slug(pv.path) as slug from page_views pv
          where pv.created_at > now() - make_interval(hours => v_hours)) s
    where exists (select 1 from posts p where p.slug = s.slug and p.status = 'published');
    exit when v_found >= v_limit or v_hours >= 168;
    v_hours := least(v_hours * 3, 168);
  end loop;

  return query
    select s.slug, count(*)::bigint as views
    from (select tp_path_slug(pv.path) as slug from page_views pv
          where pv.created_at > now() - make_interval(hours => v_hours)) s
    where exists (select 1 from posts p where p.slug = s.slug and p.status = 'published')
    group by s.slug
    order by 2 desc
    limit v_limit;
end $$;
revoke all on function public.get_most_read(integer, integer) from public;
grant execute on function public.get_most_read(integer, integer) to anon, authenticated;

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
    select tp_path_slug(path) as slug, count(*) as v, count(distinct visitor_id) as u
    from cur group by 1
  ),
  prevc as (
    select tp_path_slug(path) as slug, count(*) as v from prev group by 1
  ),
  joined as (
    select '/' || a.slug as path, a.v, a.u, coalesce(p.v, 0) as pv, po.title, po.category, po.image_url
    from art a
    left join prevc p using (slug)
    join lateral (
      select title, category, image_url from posts
      where slug = a.slug and status = 'published'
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

-- Prove: duhet te ktheje deri ne 6 rreshta (slug, views)
select * from public.get_most_read(24, 6);
