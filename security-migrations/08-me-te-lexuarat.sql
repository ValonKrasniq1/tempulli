-- =====================================================================
-- TEMPULLI - "Më të lexuarat" (publike, per faqen kryesore)
-- Kthen vetem slug + numrin e leximeve per lajmet e publikuara.
-- Nuk zbulon vizitore, IP apo te dhena personale.
-- Ekzekuto te Supabase -> SQL Editor -> Run. E sigurt per disa ekzekutime.
-- =====================================================================
create index if not exists page_views_created_idx on public.page_views (created_at);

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
    select count(distinct substring(pv.path from 10)) into v_found
    from page_views pv
    where pv.created_at > now() - make_interval(hours => v_hours)
      and pv.path like '/article/%';
    exit when v_found >= v_limit or v_hours >= 168;
    v_hours := least(v_hours * 3, 168);
  end loop;

  return query
    select substring(pv.path from 10) as slug, count(*)::bigint as views
    from page_views pv
    where pv.created_at > now() - make_interval(hours => v_hours)
      and pv.path like '/article/%'
      and exists (
        select 1 from posts p
        where p.slug = substring(pv.path from 10) and p.status = 'published'
      )
    group by 1
    order by 2 desc
    limit v_limit;
end $$;

revoke all on function public.get_most_read(integer, integer) from public;
grant execute on function public.get_most_read(integer, integer) to anon, authenticated;

-- Prove: duhet te ktheje deri ne 6 rreshta (slug, views)
select * from public.get_most_read(24, 6);
