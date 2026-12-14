-- TEMPULLI 31: Tech – Ofertat (çmimi i vjetër dhe afati i ofertës)
alter table public.tech_products add column if not exists old_price numeric;
alter table public.tech_products add column if not exists deal_until timestamptz;
