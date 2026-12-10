-- 26: Shpalljet (Punë / Shit-Bli) mund të kenë email për kontakt.
-- Mjafton njëra: telefoni OSE emaili.
alter table public.marketplace_listings add column if not exists contact_email text;
alter table public.marketplace_listings alter column contact_phone drop not null;
alter table public.marketplace_listings alter column contact_phone set default '';

alter table public.marketplace_listings drop constraint if exists marketplace_contact_check;
alter table public.marketplace_listings add constraint marketplace_contact_check check (
  coalesce(nullif(btrim(contact_phone), ''), nullif(btrim(contact_email), '')) is not null
  and (contact_email is null or contact_email = '' or contact_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')
) not valid;
