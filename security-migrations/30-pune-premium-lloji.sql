-- TEMPULLI 30: Punë – Premium, lloji i punës dhe puna në distancë
alter table public.marketplace_listings add column if not exists is_premium boolean not null default false;
alter table public.marketplace_listings add column if not exists job_type text;
alter table public.marketplace_listings add column if not exists remote boolean not null default false;
create index if not exists marketplace_listings_premium_idx on public.marketplace_listings (kind, is_premium, created_at desc);
