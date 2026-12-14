/* TEMPULLI – Rubrikat (secila me vete). Nje burim i vetem per admin, meny, faqet dhe ballinen.
   Lajmi ruan rubriken ne `category` (dhe e njejta vlere ne `subcategory`). */

export type Rubrika = {
  name: string; // emri i ruajtur ne databaze dhe i shfaqur
  slug: string; // adresa e rubrikes
  path: string; // faqja e rubrikes
  short?: string; // emri i shkurter per meny
  /** emrat e vjeter (para ndarjes), qe faqet te punojne edhe para SQL 12b */
  legacy?: string[];
};

export const RUBRIKAT: Rubrika[] = [
  { name: "Kosova", slug: "kosova", path: "/kosove", legacy: ["category.ilike.KOSOVË", "subcategory.ilike.Kosovë"] },
  { name: "Lugina e Preshevës", slug: "lugina", path: "/lugina", short: "Lugina" },
  { name: "Diaspora", slug: "diaspora", path: "/diaspora", legacy: ["subcategory.ilike.Diasporë", "title.ilike.%diaspor%", "title.ilike.%mërgimtar%", "title.ilike.%mergimtar%", "lead.ilike.%diaspor%", "lead.ilike.%mërgimtar%"] },
  { name: "Shqipëria", slug: "shqiperia", path: "/shqiperia", legacy: ["subcategory.ilike.Shqipëri"] },
  { name: "Rajoni", slug: "rajoni", path: "/rajoni", legacy: ["subcategory.ilike.Rajon"] },
  { name: "Bota", slug: "bota", path: "/bota", legacy: ["subcategory.ilike.Botë", "subcategory.ilike.Evropë"] },
  { name: "Ekonomi", slug: "ekonomi", path: "/ekonomi" },
  { name: "Sport", slug: "sport", path: "/sport" },
  { name: "Tech & Auto", slug: "teknologji", path: "/teknologji", short: "Tech", legacy: ["category.ilike.TEKNOLOGJI"] },
  { name: "Shëndeti", slug: "shendeti", path: "/shendeti", legacy: ["subcategory.ilike.Shëndeti"] },
  { name: "Magazina", slug: "magazina", path: "/magazina", legacy: ["category.ilike.FUN"] },
  { name: "Kulturë", slug: "kulture", path: "/kulture" },
  { name: "Kuriozitete", slug: "kuriozitete", path: "/kuriozitete" },
];

export const RUBRIKA_NAMES = RUBRIKAT.map((r) => r.name);

/** Emri qe shfaqet (ne databaze mbetet "Tech & Auto", qe lajmet e vjetra te mos preken). */
export function rubrikaLabel(name: string | null | undefined): string {
  const n = (name || "").trim();
  if (/^(tech & auto|teknologji)$/i.test(n)) return "Tempulli Tech";
  return n;
}

export function rubrikaBySlug(slug: string) {
  return RUBRIKAT.find((r) => r.slug === slug);
}

export function rubrikaPath(name: string | null | undefined) {
  const r = RUBRIKAT.find((x) => x.name.toLowerCase() === (name || "").toLowerCase());
  return r?.path || "/lajmet";
}

/** Filtri per Supabase .or(): rubrika e re + rubrikat shtese + emrat e vjeter. */
export function rubrikaFilter(r: Rubrika) {
  // + rubrikat shtese te lajmit (ruhen te subcategory: "Kosova, Sport, Lugina e Preshevës")
  return [`category.ilike.${r.name}`, `subcategory.ilike.%${r.name}%`, ...(r.legacy || [])].join(",");
}

/** Kthen rubriken e re nga kategoria + nenkategoria e vjeter (si SQL 12). */
export function toRubrika(category?: string | null, subcategory?: string | null, title = ""): string {
  const c = (category || "").trim();
  const s = (subcategory || "").trim().toLowerCase();
  if (RUBRIKA_NAMES.includes(c)) return c;
  const C = c.toUpperCase();
  if (C === "MAGAZINA") return s.startsWith("shëndet") ? "Shëndeti" : "Magazina";
  if (C === "FUN") return "Magazina";
  if (C === "KULTURË" || C === "KULTURE") return "Kulturë";
  if (C === "EKONOMI") return "Ekonomi";
  if (C === "SPORT") return "Sport";
  if (C === "TECH & AUTO" || C === "TEKNOLOGJI") return "Tech & Auto";
  if (C === "KOSOVË" || C === "KOSOVE") return "Kosova";
  if (s.startsWith("lugina")) return "Lugina e Preshevës";
  if (s.startsWith("kosov")) return "Kosova";
  if (s.startsWith("shqipër") || s.startsWith("shqiper")) return "Shqipëria";
  if (s.startsWith("diaspor")) return "Diaspora";
  if (s.startsWith("rajon")) return "Rajoni";
  if (s.startsWith("evrop") || s.startsWith("botë") || s.startsWith("bote")) return "Bota";
  if (/(preshev|bujano|medveg|lugin)/i.test(title)) return "Lugina e Preshevës";
  return "Kosova";
}
