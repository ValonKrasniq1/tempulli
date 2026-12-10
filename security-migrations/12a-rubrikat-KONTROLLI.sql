-- =====================================================================
-- TEMPULLI - Rubrikat me vete: KONTROLLI (vetem lexon, nuk ndryshon asgje)
-- Tregon si do te kalojne lajmet nga kategoria+nenkategoria e vjeter
-- te rubrika e re. Ekzekutoje dhe me dergo rezultatin.
-- =====================================================================
with m as (
  select coalesce(category, '') as kat, coalesce(subcategory, '') as nen,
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
    end as rubrika
  from public.posts
)
select kat as "kategoria e vjeter", nen as "nenkategoria e vjeter", rubrika as "rubrika e re", count(*) as lajme
from m group by 1, 2, 3 order by 3, 4 desc;
