-- =====================================================================
-- TEMPULLI - Rubrikat me vete: ZBATO
-- Ekzekutoje VETEM pasi ta kesh pare 12a dhe te duket ne rregull.
-- Ruhet nje kopje e vjeter (posts_kategorite_backup) qe te kthehet nese duhet.
-- =====================================================================
create table if not exists public.posts_kategorite_backup as
  select id, category, subcategory, now() as ruajtur from public.posts;
alter table public.posts_kategorite_backup enable row level security;

update public.posts set category =
    case
      when upper(category) = 'MAGAZINA' and subcategory ilike 'shëndet%' then 'Shëndeti'
      when upper(category) = 'MAGAZINA' then 'Magazina'
      when upper(category) = 'FUN' then 'Magazina'
      when upper(category) in ('KULTURË', 'KULTURE') then 'Kulturë'
      when upper(category) = 'EKONOMI' then 'Ekonomi'
      when upper(category) = 'SPORT' then 'Sport'
      when upper(category) in ('TECH & AUTO', 'TEKNOLOGJI') then 'Tech & Auto'
      when upper(category) in ('KOSOVË', 'KOSOVE') then 'Kosova'
      when subcategory ilike 'lugina%' then 'Lugina e Preshevës'
      when subcategory ilike 'kosov%' then 'Kosova'
      when subcategory ilike 'shqipëri%' or subcategory ilike 'shqiperi%' then 'Shqipëria'
      when subcategory ilike 'diaspor%' then 'Diaspora'
      when subcategory ilike 'rajon%' then 'Rajoni'
      when subcategory ilike 'evrop%' or subcategory ilike 'botë%' or subcategory ilike 'bote%' then 'Bota'
      when title ~* '(preshev|bujano|medveg|lugin)' then 'Lugina e Preshevës'
      else 'Kosova'
    end
where category is null or category not in
  ('Kosova','Lugina e Preshevës','Diaspora','Shqipëria','Rajoni','Bota','Ekonomi','Sport','Tech & Auto','Shëndeti','Magazina','Kulturë');

-- nje rubrike e vetme: nenkategoria = rubrika (qe kudo te dale e njejta etikete)
update public.posts set subcategory = category where subcategory is distinct from category;

-- Prove: sa lajme ka secila rubrike
select category as rubrika, count(*) as lajme from public.posts group by 1 order by 2 desc;
