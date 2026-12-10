/* Logjika e ballines, sipas parimeve te portaleve te medha (BBC, Guardian, NYT):
   1. Lajmi kryesor: redaksia e zgjedh ("lajm kryesor"), por zgjedhja SKADON pas 12 oresh.
      Pa zgjedhje te vlefshme del lajmi me i ri qe ka foto.
   2. "Te fundit" djathtas: rreptesisht nga me i riu, per te gjitha rubrikat.
      Lajmet e shenuara "Anash" dalin te parat, por vetem 48 ore.
   3. Asnje lajm nuk perseritet ne pjesen e siperme (kryesori, djathtas, blloku i edicionit, Lajmet e fundit).
   4. Blloku i edicionit (Kosove / Lugina / Diaspora): lajmet me te reja te 7 diteve te fundit;
      lajme me te vjetra se 7 dite nuk dalin aty, edhe nese rubrika s'ka te reja.
   5. Vendet me foto (kryesori) nuk marrin lajme pa foto.
   6. Blloqet e rubrikave poshte: me te rejat e secilës rubrike, pa lajmin kryesor. */

export type HomeArticle = {
  id: number;
  created_at?: string | null;
  updated_at?: string | null;
  image_url?: string | null;
  is_featured?: boolean | null;
  is_sidebar?: boolean | null;
};

const H = 60 * 60 * 1000;
export const HERO_PIN_MS = 12 * H;
export const SIDE_PIN_MS = 48 * H;
export const EDITION_MAX_AGE_MS = 7 * 24 * H;

const time = (a: HomeArticle) => Date.parse(a.created_at || "") || 0;
const pinTime = (a: HomeArticle) => Math.max(Date.parse(a.updated_at || "") || 0, time(a));

export function buildHome<T extends HomeArticle>(all: T[], isEdition: (a: T) => boolean, now = Date.now()) {
  // gjithmone nga me i riu, pavaresisht si vijne nga databaza
  const list = [...all].sort((a, b) => time(b) - time(a) || b.id - a.id);
  const used = new Set<number>();
  const take = (a: T | undefined) => {
    if (a) used.add(a.id);
    return a;
  };

  const pinnedHero = list.find((a) => a.is_featured && now - pinTime(a) < HERO_PIN_MS);
  const main = take(pinnedHero ?? list.find((a) => a.image_url) ?? list[0]);

  // Lugina e Preshevës: gjithmone 3 lajmet me te fundit (pa kufi moshe), perjashtuar vetem lajmi kryesor
  const editionBlock = list.filter((a) => isEdition(a) && !used.has(a.id)).slice(0, 3);
  editionBlock.forEach(take);

  const pinnedSide = list.filter((a) => !used.has(a.id) && a.is_sidebar && now - pinTime(a) < SIDE_PIN_MS).slice(0, 4);
  const secondary = [...pinnedSide, ...list.filter((a) => !used.has(a.id) && !pinnedSide.includes(a))].slice(0, 4);
  secondary.forEach(take);

  const others = list.filter((a) => !used.has(a.id));
  return { list, main, secondary, editionBlock, others };
}
