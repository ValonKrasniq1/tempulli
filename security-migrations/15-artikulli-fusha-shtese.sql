-- =====================================================================
-- TEMPULLI - Fusha shtese per lajmin: etiketat, SEO, pershkrimi i fotos
-- Ekzekuto te Supabase -> SQL Editor -> Run. E sigurt per disa ekzekutime.
-- =====================================================================
alter table public.posts add column if not exists tags text[];
alter table public.posts add column if not exists seo_title text;
alter table public.posts add column if not exists seo_description text;
alter table public.posts add column if not exists image_caption text;
create index if not exists posts_tags_idx on public.posts using gin (tags);

select column_name from information_schema.columns
where table_schema = 'public' and table_name = 'posts'
  and column_name in ('tags', 'seo_title', 'seo_description', 'image_caption');
