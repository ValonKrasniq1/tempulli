-- =====================================================================
-- TEMPULLI - Sondazhet (pyetje + deri ne 50 pergjigje, on/off nga admin)
-- Ekzekuto te Supabase -> SQL Editor -> Run. E sigurt per disa ekzekutime.
-- =====================================================================
create table if not exists public.polls (
  id bigint generated always as identity primary key,
  question text not null,
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.poll_options (
  id bigint generated always as identity primary key,
  poll_id bigint not null references public.polls(id) on delete cascade,
  label text not null,
  sort_order integer not null default 0
);

create table if not exists public.poll_votes (
  id bigint generated always as identity primary key,
  poll_id bigint not null references public.polls(id) on delete cascade,
  option_id bigint not null references public.poll_options(id) on delete cascade,
  voter_id text not null,
  created_at timestamptz not null default now(),
  unique (poll_id, voter_id)
);

create index if not exists poll_options_poll_idx on public.poll_options (poll_id);
create index if not exists poll_votes_poll_idx on public.poll_votes (poll_id, option_id);

alter table public.polls enable row level security;
alter table public.poll_options enable row level security;
alter table public.poll_votes enable row level security;

-- Vetem admini menaxhon sondazhet dhe sheh votat
drop policy if exists "polls admin" on public.polls;
create policy "polls admin" on public.polls for all
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "poll_options admin" on public.poll_options;
create policy "poll_options admin" on public.poll_options for all
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "poll_votes admin" on public.poll_votes;
create policy "poll_votes admin" on public.poll_votes for select
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- Rezultatet e nje sondazhi (vetem numrat, pa te dhena te votuesve)
create or replace function public.poll_payload(p_poll bigint)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'id', p.id,
    'question', p.question,
    'total', (select count(*) from poll_votes v where v.poll_id = p.id),
    'options', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', o.id,
        'label', o.label,
        'votes', (select count(*) from poll_votes v where v.option_id = o.id)
      ) order by o.sort_order, o.id)
      from poll_options o where o.poll_id = p.id), '[]'::jsonb)
  )
  from polls p where p.id = p_poll;
$$;
revoke all on function public.poll_payload(bigint) from public, anon, authenticated;

-- Sondazhi aktiv per faqen (null nese s'ka)
create or replace function public.get_active_poll()
returns jsonb language sql stable security definer set search_path = public as $$
  select public.poll_payload(id) from polls where is_active order by created_at desc limit 1;
$$;

-- Votimi: nje vote per pajisje ne cdo sondazh
create or replace function public.vote_poll(p_poll bigint, p_option bigint, p_voter text)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if p_voter is null or length(p_voter) < 8 or length(p_voter) > 80 then
    raise exception 'Votues i pavlefshëm';
  end if;
  if not exists (select 1 from polls where id = p_poll and is_active) then
    raise exception 'Sondazhi nuk është aktiv';
  end if;
  if not exists (select 1 from poll_options where id = p_option and poll_id = p_poll) then
    raise exception 'Përgjigje e pavlefshme';
  end if;
  insert into poll_votes (poll_id, option_id, voter_id)
  values (p_poll, p_option, p_voter)
  on conflict (poll_id, voter_id) do nothing;
  return public.poll_payload(p_poll);
end $$;

revoke all on function public.get_active_poll() from public;
revoke all on function public.vote_poll(bigint, bigint, text) from public;
grant execute on function public.get_active_poll() to anon, authenticated;
grant execute on function public.vote_poll(bigint, bigint, text) to anon, authenticated;

-- Prove: duhet te ktheje NULL (ende s'ka sondazh aktiv)
select public.get_active_poll();
