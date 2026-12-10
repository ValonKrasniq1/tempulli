-- 27: Afati i shpalljeve + Punë ON/OFF nga admini
-- 1) Sa ditë qëndron shpallja: pas kësaj date nuk shfaqet më (bosh = pa afat)
alter table public.marketplace_listings add column if not exists expires_at timestamptz;

-- 2) Punë ON/OFF (Admin → Pamja & funksionet). Si parazgjedhje: ON
insert into public.site_settings (key, value) values ('jobs', 'on')
on conflict (key) do nothing;
