-- 18: Shit–Bli & Punë – fushat e reja (modeli i ri)
-- E sjell nga jashtë, kontakt me WhatsApp / Viber
alter table public.marketplace_listings add column if not exists from_abroad boolean not null default false;
alter table public.marketplace_listings add column if not exists contact_whatsapp boolean not null default false;
alter table public.marketplace_listings add column if not exists contact_viber boolean not null default false;
