-- =====================================================================
-- TEMPULLI - Regjistri i gabimeve: faqet 404 dhe gabimet e faqes
-- Faqja shenon cdo 404 / gabim (adresa, nga erdhi lexuesi, sa here).
-- Vetem admini i sheh. Ekzekuto te Supabase -> SQL Editor -> Run.
-- =====================================================================
create table if not exists public.site_errors (
  id bigint generated always as identity primary key,
  kind text not null,            -- '404' ose 'gabim'
  path text not null,
  detail text not null default '',
  referrer text,
  hits integer not null default 1,
  first_seen timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  unique (kind, path, detail)
);
alter table public.site_errors enable row level security;

drop policy if exists "site_errors admin" on public.site_errors;
create policy "site_errors admin" on public.site_errors for all
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

create or replace function public.log_site_error(p_kind text, p_path text, p_detail text, p_referrer text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_kind not in ('404', 'gabim') or p_path is null or length(p_path) > 500 then
    return;
  end if;
  insert into site_errors (kind, path, detail, referrer)
  values (p_kind, left(p_path, 500), left(coalesce(p_detail, ''), 300), left(p_referrer, 300))
  on conflict (kind, path, detail) do update
    set hits = site_errors.hits + 1,
        last_seen = now(),
        referrer = coalesce(excluded.referrer, site_errors.referrer);
end $$;

revoke all on function public.log_site_error(text, text, text, text) from public;
grant execute on function public.log_site_error(text, text, text, text) to anon, authenticated;

-- Prove: duhet te ktheje 0 (ende pa gabime te regjistruara)
select count(*) from public.site_errors;
