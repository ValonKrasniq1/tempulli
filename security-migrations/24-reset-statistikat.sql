-- 24: RESET i statistikave (Insight / Analytics) – fillon cdo gje nga 0
-- ⚠️ KUJDES: fshin te gjitha vizitat, lexuesit live dhe statistikat e reklamave.
-- Para fshirjes ruhet nje KOPJE (tabelat *_backup_reset). Nese ndryshon mendje, te dhenat jane aty.
-- Lajmet, shpalljet, reklamat (banerat), perdoruesit dhe cilesimet NUK preken.
-- Ekzekutoje te Supabase -> SQL Editor -> Run.

do $$
declare
  t text;
begin
  foreach t in array array['page_views', 'live_visitors', 'active_visitors', 'visitor_sessions', 'ad_events'] loop
    if to_regclass('public.' || t) is not null then
      -- 1) kopja rezerve
      execute format('drop table if exists public.%I', t || '_backup_reset');
      execute format('create table public.%I as table public.%I', t || '_backup_reset', t);
      execute format('alter table public.%I enable row level security', t || '_backup_reset'); -- askush s'e lexon nga faqja
      -- 2) fillo nga 0
      execute format('truncate table public.%I restart identity', t);
      raise notice 'U resetua: % (kopja: %_backup_reset)', t, t;
    end if;
  end loop;

  -- Numeruesit e shikimeve te artikujve (nese ekzistojne)
  if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'posts' and column_name = 'views') then
    execute 'drop table if exists public.posts_views_backup_reset';
    execute 'create table public.posts_views_backup_reset as select id, views from public.posts';
    execute 'alter table public.posts_views_backup_reset enable row level security';
    execute 'update public.posts set views = 0';
    raise notice 'U resetuan shikimet e artikujve (kopja: posts_views_backup_reset)';
  end if;

  -- Shikimet e telefonave (Tempulli Tech)
  if to_regclass('public.tech_devices') is not null then
    update public.tech_devices set popularity = 0;
  end if;
end $$;

-- Pas 1-2 javesh, kur je i sigurt, i fshin kopjet me:
-- drop table if exists public.page_views_backup_reset, public.live_visitors_backup_reset, public.active_visitors_backup_reset,
--   public.visitor_sessions_backup_reset, public.ad_events_backup_reset, public.posts_views_backup_reset;
