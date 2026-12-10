-- =====================================================================
-- TEMPULLI - Burimet e lajmeve + RSS
-- - Lista e burimeve (Euronews Albania, Koha, RTK...) me RSS opsional
-- - Çdo lajm mund të ketë "Burimi: X" me link
-- Ekzekuto te Supabase -> SQL Editor -> Run. E sigurt per disa ekzekutime.
-- =====================================================================
create table if not exists public.news_sources (
  id bigint generated always as identity primary key,
  name text not null unique,
  website text,
  rss_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.news_sources enable row level security;
drop policy if exists "news_sources admin" on public.news_sources;
create policy "news_sources admin" on public.news_sources for all
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

alter table public.posts add column if not exists source_name text;
alter table public.posts add column if not exists source_url text;
create index if not exists posts_source_url_idx on public.posts (source_url);

-- Disa burime fillestare (RSS-in e shton ti te admin -> Burimet & RSS)
insert into public.news_sources (name, website) values
  ('Euronews Albania', 'https://euronews.al'),
  ('Koha', 'https://www.koha.net'),
  ('RTK', 'https://www.rtklive.com'),
  ('Kallxo', 'https://kallxo.com'),
  ('Klan Kosova', 'https://klankosova.tv'),
  ('Telegrafi', 'https://telegrafi.com'),
  ('Gazeta Express', 'https://www.gazetaexpress.com'),
  ('Top Channel', 'https://top-channel.tv'),
  ('Reuters', 'https://www.reuters.com'),
  ('AP', 'https://apnews.com')
on conflict (name) do nothing;

select name, website from public.news_sources order by name;
