-- KONTROLLI I SIGURISE - vetem LEXON, nuk ndryshon asgje.
select
  case when exists (select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname='Allow public upload news images')
       then '❌ JO - fotot e lajmeve ende te hapura' else '✅ Fotot e lajmeve - vetem admini' end as kontrolli_1,
  case when exists (select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname in ('ad_banners_upload','ad_banners_update','ad_banners_delete'))
       then '❌ JO - fotot e banerave ende te hapura' else '✅ Fotot e banerave - vetem admini' end as kontrolli_2,
  case when exists (select 1 from pg_policies where schemaname='public' and tablename='ad_banners' and policyname='ad_banners_public_read' and qual like '%end_date%')
       then '✅ Banerat skadojne vete' else '❌ JO - banerat nuk skadojne vete' end as kontrolli_3,
  (select coalesce(string_agg(c.relname, ', '), '✅ asnje')
     from pg_class c join pg_namespace n on n.oid=c.relnamespace
    where c.relkind='r' and n.nspname='public' and not c.relrowsecurity) as tabela_pa_mbrojtje;
