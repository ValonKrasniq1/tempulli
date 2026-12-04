-- TEMPULLI - Artikujt e sponsorizuar (me pagese). E sigurt per disa ekzekutime.
alter table public.posts add column if not exists is_sponsored boolean not null default false;
alter table public.posts add column if not exists sponsor_name text;
select '✅ Gati - artikujt e sponsorizuar jane aktive' as rezultati;
