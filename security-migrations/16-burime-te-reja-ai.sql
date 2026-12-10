-- =====================================================================
-- TEMPULLI - Burime te reja + lajmet per Luginen (falas, pa AI)
-- - lang: gjuha e burimit (sq / sr)
-- Ekzekuto te Supabase -> SQL Editor -> Run. E sigurt per disa ekzekutime.
-- =====================================================================
alter table public.news_sources add column if not exists lang text not null default 'sq';
alter table public.news_sources add column if not exists auto_ai boolean not null default false;
alter table public.news_sources add column if not exists rubrika text;

-- Portalet shqip (RSS-in e gjen faqja vete; ku s'ka, perdoret Google News)
insert into public.news_sources (name, website, rss_url) values
  ('Albinfo', 'https://www.albinfo.ch', 'https://www.albinfo.ch'),
  ('Dukagjini', 'https://www.dukagjini.com', 'https://www.dukagjini.com'),
  ('Alsat', 'https://alsat.mk', 'https://alsat.mk'),
  ('TV21', 'https://tv21.tv', 'https://tv21.tv'),
  ('BalkanWeb', 'https://www.balkanweb.com', 'https://www.balkanweb.com'),
  ('Gazeta Shqip', 'https://gazeta-shqip.com', 'https://gazeta-shqip.com'),
  ('CNA', 'https://www.cna.al', 'https://www.cna.al'),
  ('Ekonomia Online', 'https://ekonomiaonline.com', 'https://ekonomiaonline.com'),
  ('Indeksonline', 'https://indeksonline.net', 'https://indeksonline.net'),
  ('Nacionale', 'https://www.nacionale.com', 'https://www.nacionale.com')
on conflict (name) do nothing;

-- Lajmet per Luginen nga Google News (shqip + serbisht). Falas, pa AI.
insert into public.news_sources (name, website, rss_url, lang, auto_ai, rubrika) values
  ('Lajme shqip · Lugina', 'https://news.google.com',
   'https://news.google.com/rss/search?q=Bujanoc+OR+Presheve+OR+Medvegje+OR+%22Lugina+e+Presheves%22&hl=sq&gl=AL&ceid=AL:sq', 'sq', false, 'Lugina e Preshevës'),
  ('Mediat serbe · Lugina', 'https://news.google.com',
   'https://news.google.com/rss/search?q=Bujanovac+OR+Pre%C5%A1evo+OR+Medve%C4%91a&hl=sr&gl=RS&ceid=RS:sr', 'sr', false, 'Lugina e Preshevës')
on conflict (name) do nothing;



select name, lang from public.news_sources order by name;
