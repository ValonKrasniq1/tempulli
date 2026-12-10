-- 22: Tempulli Tech – kompjutera & laptopë ne te njejten databaze me telefonat
-- Ekzekutoje te Supabase -> SQL Editor -> Run. E sigurt edhe nese e ekzekuton dy here.
alter table public.tech_devices add column if not exists kind text not null default 'telefon';
alter table public.tech_devices add column if not exists gpu text;
alter table public.tech_devices add column if not exists battery_wh int;
do $$ begin
  alter table public.tech_devices add constraint tech_devices_kind_chk check (kind in ('telefon','laptop','tablet'));
exception when duplicate_object then null; end $$;
create index if not exists tech_devices_kind_idx on public.tech_devices(kind);
