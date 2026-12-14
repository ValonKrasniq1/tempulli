-- =====================================================================
-- TEMPULLI - Programet (si te Euronews): TEMPULLI 60", Lugina 360°,
-- TEMPULLI Tech, TEMPULLI Revista. Prezantuesi, orari, pershkrimi dhe logo
-- plotesohen nga dashboard-i (/admin/programet).
-- Lajmet dhe videot lidhen me programin permes kolones "program" (slug).
-- Ekzekuto te Supabase -> SQL Editor -> Run. E sigurt per disa ekzekutime.
-- =====================================================================
create table if not exists public.programs (
  slug text primary key check (slug ~ '^[a-z0-9-]{2,60}$'),
  name text not null,
  description text not null default '',
  host text not null default '',
  schedule text not null default '',
  logo_url text,
  color text not null default '#D41C3D',
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.programs (slug, name, sort_order) values
  ('tempulli-60', 'TEMPULLI 60"', 1),
  ('lugina-360', 'Lugina 360°', 2),
  ('tempulli-tech', 'TEMPULLI Tech', 3),
  ('tempulli-revista', 'TEMPULLI Revista', 4)
on conflict (slug) do nothing;

alter table public.programs enable row level security;

drop policy if exists programs_public_read on public.programs;
create policy programs_public_read on public.programs for select to anon, authenticated
  using (active or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists programs_admin on public.programs;
create policy programs_admin on public.programs for all to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- Lidhja e lajmeve dhe videove me programin
alter table public.posts add column if not exists program text references public.programs(slug) on update cascade on delete set null;
alter table public.video_stories add column if not exists program text references public.programs(slug) on update cascade on delete set null;
create index if not exists posts_program_idx on public.posts (program, created_at desc) where program is not null;
create index if not exists video_stories_program_idx on public.video_stories (program) where program is not null;
