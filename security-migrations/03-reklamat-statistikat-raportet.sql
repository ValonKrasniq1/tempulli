-- =====================================================================
-- TEMPULLI - Reklamat: statistika, rotacion, raporte per klientin
-- Ekzekuto te Supabase -> SQL Editor -> Run.
-- E sigurt per t'u ekzekutuar edhe disa here. Nje transaksion: nese del
-- gabim, asgje nuk ndryshon.
-- =====================================================================
begin;

-- ---------- 1) Kolonat qe i duhen panelit te ri ----------
alter table public.ad_banners
  add column if not exists is_exclusive     boolean     not null default false,
  add column if not exists duration_seconds integer     not null default 10,
  add column if not exists sort_order       integer     not null default 0,
  add column if not exists created_at       timestamptz not null default now(),
  add column if not exists updated_at       timestamptz not null default now(),
  add column if not exists client_name      text;

-- ---------- 2) Publiku sheh vetem banerat aktive, brenda dates,
--               dhe vetem nese pozicioni eshte ON ----------
drop policy if exists ad_banners_public_read on public.ad_banners;
create policy ad_banners_public_read on public.ad_banners
  for select to anon, authenticated
  using (
    is_active = true
    and (start_date is null or start_date <= now())
    and (end_date   is null or end_date   >  now())
    and not exists (
      select 1 from public.ad_positions p
      where p.position = ad_banners.position and p.is_enabled = false
    )
  );

-- ---------- 3) Ngjarjet: shfaqje + klikime ----------
create table if not exists public.ad_events (
  id          bigint generated always as identity primary key,
  banner_id   bigint      not null references public.ad_banners(id) on delete cascade,
  position    text        not null,
  event_type  text        not null check (event_type in ('impression','click')),
  device      text        check (device in ('mobile','tablet','desktop')),
  visitor_id  uuid,
  page_path   text,
  created_at  timestamptz not null default now()
);
create index if not exists ad_events_banner_time_idx on public.ad_events (banner_id, created_at);
create index if not exists ad_events_visitor_idx     on public.ad_events (banner_id, visitor_id, event_type, created_at);

alter table public.ad_events enable row level security;
drop policy if exists ad_events_admin_read on public.ad_events;
create policy ad_events_admin_read on public.ad_events
  for select to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');
-- (Askush nuk shkruan direkt; vetem permes funksionit track_ad_event.)

-- ---------- 4) Linqet e raporteve per klientin ----------
create table if not exists public.ad_report_links (
  banner_id  bigint primary key references public.ad_banners(id) on delete cascade,
  token      uuid not null unique default gen_random_uuid(),
  created_at timestamptz not null default now()
);
alter table public.ad_report_links enable row level security;
drop policy if exists ad_report_links_admin on public.ad_report_links;
create policy ad_report_links_admin on public.ad_report_links
  for all to authenticated
  using      (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- ---------- 5) Regjistrimi i nje shfaqjeje / klikimi ----------
create or replace function public.track_ad_event(
  p_banner_id bigint,
  p_event     text,
  p_device    text default null,
  p_visitor   uuid default null,
  p_path      text default null
) returns void
language plpgsql security definer set search_path = public as $$
declare v_pos text;
begin
  if p_event not in ('impression','click') then return; end if;

  select b.position into v_pos
  from ad_banners b
  where b.id = p_banner_id and b.is_active
    and (b.start_date is null or b.start_date <= now())
    and (b.end_date   is null or b.end_date   >  now());
  if v_pos is null then return; end if;

  -- mbrojtje nga numerimi i dyfishte / spam
  if p_visitor is not null and exists (
    select 1 from ad_events e
    where e.banner_id = p_banner_id and e.visitor_id = p_visitor
      and e.event_type = p_event
      and e.created_at > now() - case when p_event = 'click' then interval '30 seconds' else interval '5 seconds' end
  ) then return; end if;

  insert into ad_events (banner_id, position, event_type, device, visitor_id, page_path)
  values (
    p_banner_id, v_pos, p_event,
    case when p_device in ('mobile','tablet','desktop') then p_device end,
    p_visitor, left(p_path, 300)
  );
end $$;
revoke all on function public.track_ad_event(bigint, text, text, uuid, text) from public;
grant execute on function public.track_ad_event(bigint, text, text, uuid, text) to anon, authenticated;

-- ---------- 6) Llogaritja e raportit (e brendshme) ----------
create or replace function public.ad_report_data(p_banner_id bigint, p_from timestamptz, p_to timestamptz)
returns jsonb language sql stable security definer set search_path = public as $$
  with ev as (
    select * from ad_events
    where banner_id = p_banner_id and created_at >= p_from and created_at < p_to
  ),
  days as (
    select d::date as day
    from generate_series(
      (p_from at time zone 'Europe/Belgrade')::date,
      ((p_to - interval '1 second') at time zone 'Europe/Belgrade')::date,
      interval '1 day') d
  ),
  daily as (
    select days.day,
      count(ev.id) filter (where ev.event_type = 'impression') as impressions,
      count(ev.id) filter (where ev.event_type = 'click')      as clicks
    from days
    left join ev on (ev.created_at at time zone 'Europe/Belgrade')::date = days.day
    group by days.day
  )
  select jsonb_build_object(
    'impressions', (select count(*) from ev where event_type = 'impression'),
    'clicks',      (select count(*) from ev where event_type = 'click'),
    'reach',       (select count(distinct visitor_id) from ev where event_type = 'impression'),
    'daily', coalesce((select jsonb_agg(jsonb_build_object('day', day, 'impressions', impressions, 'clicks', clicks) order by day) from daily), '[]'::jsonb),
    'devices', coalesce((select jsonb_agg(jsonb_build_object('device', coalesce(device, 'tjeter'), 'impressions', i, 'clicks', c))
                         from (select device,
                                      count(*) filter (where event_type = 'impression') i,
                                      count(*) filter (where event_type = 'click') c
                               from ev group by device) x), '[]'::jsonb),
    'hours', coalesce((select jsonb_agg(jsonb_build_object('hour', h, 'impressions', i) order by h)
                       from (select extract(hour from created_at at time zone 'Europe/Belgrade')::int h, count(*) i
                             from ev where event_type = 'impression' group by 1) x), '[]'::jsonb),
    'pages', coalesce((select jsonb_agg(jsonb_build_object('path', page_path, 'impressions', i) order by i desc)
                       from (select page_path, count(*) i from ev
                             where event_type = 'impression' and page_path is not null
                             group by 1 order by 2 desc limit 5) x), '[]'::jsonb)
  );
$$;
revoke all on function public.ad_report_data(bigint, timestamptz, timestamptz) from public, anon, authenticated;

create or replace function public.build_ad_report(p_banner_id bigint, p_from timestamptz, p_to timestamptz)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare b ad_banners; v_from timestamptz; v_to timestamptz;
begin
  select * into b from ad_banners where id = p_banner_id;
  if not found then return null; end if;

  v_to   := coalesce(p_to,   least(now(), coalesce(b.end_date::timestamptz, now())));
  v_from := coalesce(p_from, coalesce(b.start_date::timestamptz, b.created_at, now() - interval '30 days'));
  if v_from < v_to - interval '366 days' then v_from := v_to - interval '366 days'; end if;
  if v_from >= v_to then v_from := v_to - interval '1 day'; end if;

  return jsonb_build_object(
    'banner', jsonb_build_object(
      'id', b.id, 'title', b.title, 'position', b.position, 'image_url', b.image_url,
      'link_url', b.link_url, 'client_name', b.client_name, 'is_active', b.is_active,
      'start_date', b.start_date, 'end_date', b.end_date),
    'from', v_from, 'to', v_to, 'generated_at', now(),
    'stats', ad_report_data(b.id, v_from, v_to)
  );
end $$;
revoke all on function public.build_ad_report(bigint, timestamptz, timestamptz) from public, anon, authenticated;

-- ---------- 7) Raporti per adminin ----------
create or replace function public.get_ad_report(p_banner_id bigint, p_from timestamptz default null, p_to timestamptz default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') <> 'admin' then
    raise exception 'Nuk keni qasje';
  end if;
  return build_ad_report(p_banner_id, p_from, p_to);
end $$;
revoke all on function public.get_ad_report(bigint, timestamptz, timestamptz) from public, anon;
grant execute on function public.get_ad_report(bigint, timestamptz, timestamptz) to authenticated;

-- ---------- 8) Raporti per klientin (me link sekret) ----------
create or replace function public.get_client_ad_report(p_token uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_id bigint;
begin
  select banner_id into v_id from ad_report_links where token = p_token;
  if v_id is null then return null; end if;
  return build_ad_report(v_id, null, null);
end $$;
revoke all on function public.get_client_ad_report(uuid) from public;
grant execute on function public.get_client_ad_report(uuid) to anon, authenticated;

-- ---------- 9) Statistikat e shkurtra per kartat ne admin ----------
create or replace function public.get_ad_banner_stats(p_position text)
returns table (banner_id bigint, impressions bigint, clicks bigint, impressions_7d bigint, clicks_7d bigint)
language plpgsql stable security definer set search_path = public as $$
begin
  if coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') <> 'admin' then
    raise exception 'Nuk keni qasje';
  end if;
  return query
    select b.id::bigint,
      count(e.id) filter (where e.event_type = 'impression'),
      count(e.id) filter (where e.event_type = 'click'),
      count(e.id) filter (where e.event_type = 'impression' and e.created_at > now() - interval '7 days'),
      count(e.id) filter (where e.event_type = 'click'      and e.created_at > now() - interval '7 days')
    from ad_banners b
    left join ad_events e on e.banner_id = b.id
    where b.position = p_position
    group by b.id;
end $$;
revoke all on function public.get_ad_banner_stats(text) from public, anon;
grant execute on function public.get_ad_banner_stats(text) to authenticated;

commit;

-- KONTROLL: duhet te dale 1 rresht me "✅ Gati"
select case when to_regclass('public.ad_events') is not null
             and to_regclass('public.ad_report_links') is not null
            then '✅ Gati - statistikat dhe raportet jane aktive' else '❌ Dicka mungon' end as rezultati;
