-- =====================================================================
-- TEMPULLI - Njoftimet push (lexuesit qe pranojne njoftime)
-- Ekzekuto te Supabase -> SQL Editor -> Run. E sigurt per disa ekzekutime.
-- =====================================================================
begin;

create table if not exists public.push_subscriptions (
  id          bigint generated always as identity primary key,
  endpoint    text not null unique,
  p256dh      text not null,
  auth        text not null,
  device      text,
  created_at  timestamptz not null default now(),
  last_seen   timestamptz not null default now()
);
alter table public.push_subscriptions enable row level security;
-- asnje policy: askush nuk i lexon direkt; vetem permes funksioneve me poshte

create table if not exists public.push_log (
  id          bigint generated always as identity primary key,
  title       text not null,
  body        text,
  url         text,
  sent        integer not null default 0,
  failed      integer not null default 0,
  created_at  timestamptz not null default now()
);
alter table public.push_log enable row level security;
drop policy if exists push_log_admin on public.push_log;
create policy push_log_admin on public.push_log
  for all to authenticated
  using      (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- Lexuesi pranon njoftimet
create or replace function public.save_push_subscription(p_endpoint text, p_p256dh text, p_auth text, p_device text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_endpoint is null or p_endpoint !~ '^https://' or length(p_endpoint) > 1000
     or length(coalesce(p_p256dh,'')) not between 40 and 200
     or length(coalesce(p_auth,'')) not between 10 and 100 then
    return;
  end if;
  insert into push_subscriptions (endpoint, p256dh, auth, device)
  values (p_endpoint, p_p256dh, p_auth, left(p_device, 20))
  on conflict (endpoint) do update
    set p256dh = excluded.p256dh, auth = excluded.auth, last_seen = now();
end $$;
revoke all on function public.save_push_subscription(text, text, text, text) from public;
grant execute on function public.save_push_subscription(text, text, text, text) to anon, authenticated;

-- Lexuesi i ndal njoftimet (ose pajisja nuk ekziston me)
create or replace function public.remove_push_subscription(p_endpoint text)
returns void language sql security definer set search_path = public as $$
  delete from push_subscriptions where endpoint = p_endpoint;
$$;
revoke all on function public.remove_push_subscription(text) from public;
grant execute on function public.remove_push_subscription(text) to anon, authenticated;

-- Vetem admini merr listen per dergim
create or replace function public.get_push_subscriptions()
returns table (endpoint text, p256dh text, auth text)
language plpgsql stable security definer set search_path = public as $$
begin
  if coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') <> 'admin' then
    raise exception 'Nuk keni qasje';
  end if;
  return query select s.endpoint, s.p256dh, s.auth from push_subscriptions s;
end $$;
revoke all on function public.get_push_subscriptions() from public, anon;
grant execute on function public.get_push_subscriptions() to authenticated;

-- Statistika per adminin
create or replace function public.get_push_stats()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') <> 'admin' then
    raise exception 'Nuk keni qasje';
  end if;
  return jsonb_build_object(
    'total',   (select count(*) from push_subscriptions),
    'mobile',  (select count(*) from push_subscriptions where device = 'mobile'),
    'desktop', (select count(*) from push_subscriptions where device = 'desktop'),
    'last7',   (select count(*) from push_subscriptions where created_at > now() - interval '7 days')
  );
end $$;
revoke all on function public.get_push_stats() from public, anon;
grant execute on function public.get_push_stats() to authenticated;

commit;

select '✅ Gati - njoftimet push jane aktive' as rezultati;
