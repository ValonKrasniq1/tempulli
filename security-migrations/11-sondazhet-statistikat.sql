-- =====================================================================
-- TEMPULLI - Sondazhet: qyteti, pajisja dhe mbrojtja nga votimi i shumefishte
-- - Ruhen: qyteti, shteti, pajisja (telefon/kompjuter/tablet) dhe IP e
--   "hash-uar" (e pakthyeshme) - jo IP e vertete, jo emra.
-- - Votohet vetem permes faqes (celes sekret), jo direkt.
-- - Nje vote per pajisje + maksimum 3 vota nga i njejti rrjet (IP) per sondazh.
-- Ekzekuto te Supabase -> SQL Editor -> Run. E sigurt per disa ekzekutime.
-- =====================================================================
alter table public.poll_votes add column if not exists city text;
alter table public.poll_votes add column if not exists country text;
alter table public.poll_votes add column if not exists device text;
alter table public.poll_votes add column if not exists ip_hash text;
create index if not exists poll_votes_ip_idx on public.poll_votes (poll_id, ip_hash);

-- Celesi sekret (askush s'e lexon nga faqja: RLS pa asnje rregull)
create table if not exists public.app_secrets (name text primary key, value text not null);
alter table public.app_secrets enable row level security;
insert into public.app_secrets (name, value)
values ('poll_key', md5(random()::text || clock_timestamp()::text) || md5(random()::text || clock_timestamp()::text))
on conflict (name) do nothing;

create or replace function public.vote_poll2(
  p_poll bigint, p_option bigint, p_voter text,
  p_city text, p_country text, p_device text, p_ip_hash text, p_key text
) returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if p_key is null or p_key <> (select value from app_secrets where name = 'poll_key') then
    raise exception 'Nuk lejohet';
  end if;
  if p_voter is null or length(p_voter) < 8 or length(p_voter) > 80 then
    raise exception 'Votues i pavlefshëm';
  end if;
  if not exists (select 1 from polls where id = p_poll and is_active) then
    raise exception 'Sondazhi nuk është aktiv';
  end if;
  if not exists (select 1 from poll_options where id = p_option and poll_id = p_poll) then
    raise exception 'Përgjigje e pavlefshme';
  end if;
  -- e njejta pajisje: vota e pare mbetet
  if exists (select 1 from poll_votes where poll_id = p_poll and voter_id = p_voter) then
    return public.poll_payload(p_poll);
  end if;
  -- i njejti rrjet: maksimum 3 (familja / zyra mund te votojne, spam-i jo)
  if p_ip_hash is not null and (select count(*) from poll_votes where poll_id = p_poll and ip_hash = p_ip_hash) >= 3 then
    raise exception 'LIMIT';
  end if;
  insert into poll_votes (poll_id, option_id, voter_id, city, country, device, ip_hash)
  values (p_poll, p_option, p_voter, left(p_city, 80), left(p_country, 8), left(p_device, 20), p_ip_hash)
  on conflict (poll_id, voter_id) do nothing;
  return public.poll_payload(p_poll);
end $$;

-- Votimi i vjeter (pa statistika) mbyllet; votohet vetem permes faqes
revoke all on function public.vote_poll(bigint, bigint, text) from public, anon, authenticated;
revoke all on function public.vote_poll2(bigint, bigint, text, text, text, text, text, text) from public;
grant execute on function public.vote_poll2(bigint, bigint, text, text, text, text, text, text) to anon, authenticated;

-- KOPJO kete vlere dhe vendose te Vercel si POLL_SECRET (shiko udhezimet)
select value as "POLL_SECRET" from public.app_secrets where name = 'poll_key';
