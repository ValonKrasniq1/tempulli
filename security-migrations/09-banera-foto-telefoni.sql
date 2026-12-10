-- =====================================================================
-- TEMPULLI - Foto e veçantë e banerit për telefon (opsionale)
-- Nese baneri ka foto per telefon, ne ekranet < 768px shfaqet ajo;
-- perndryshe shfaqet fotoja e zakonshme. E sigurt per disa ekzekutime.
-- =====================================================================
alter table public.ad_banners add column if not exists mobile_image_url text;

-- Prove: duhet te dale kolona e re
select column_name from information_schema.columns
where table_schema = 'public' and table_name = 'ad_banners' and column_name = 'mobile_image_url';
