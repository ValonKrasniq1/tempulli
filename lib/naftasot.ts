/* PARTNERITET me NaftaSot – shih PARTNERS.md.
   Burimi i vetem: feed-i zyrtar "kosovo-averages" (vetem mesataret e Kosoves per sot).
   - Celesi lexohet VETEM ne server nga NAFTASOT_FEED_KEY (pa NEXT_PUBLIC_, nuk shkon kurre ne shfletues).
   - Cache 10 min (revalidate 600): mesataret e reja dalin brenda 10 minutave.
   - Nese feed-i deshton ose ok != true: kthehet null dhe blloku fshihet (asnjehere numra te vjeter si "sot").
   - Nuk ruajme dhe nuk logojme vlerat per te krijuar histori. Pa cmime pompash/brendesh. */

const FEED_URL = "https://api.naftasot.com/api/feeds/kosovo-averages";
export const NAFTASOT_CREDIT_URL = "https://naftasot.com/?utm_source=tempulli&utm_medium=referral&utm_campaign=averages_feed";

export type NaftaFeedFuel = { key: string; name: string; avg: number; date: string };
export type NaftaFeed = { date: string; fuels: NaftaFeedFuel[] };

type FeedResponse = {
  ok?: boolean;
  date?: string;
  fuels?: { key?: string; name?: string; avg?: number; date?: string }[];
};

/* Mesataret e sotme nga feed-i. null kur s'ka celes, feed-i deshton ose ok != true. */
export async function getNaftaFeed(): Promise<NaftaFeed | null> {
  const key = process.env.NAFTASOT_FEED_KEY;
  if (!key) return null;
  try {
    const res = await fetch(FEED_URL, {
      headers: { Authorization: `Bearer ${key}`, Accept: "application/json" },
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(8000),
      redirect: "error", // asnje ridrejtim drejt adresave te tjera
    });
    if (!res.ok) return null;
    if (!/application\/json/i.test(res.headers.get("content-type") || "")) return null;
    // Mbrojtje: pergjigjja e NaftaSot mund te jete vetem JSON i vogel (max 32 KB)
    const raw = await res.text();
    if (raw.length > 32_000) return null;
    const j = JSON.parse(raw) as FeedResponse;
    if (j?.ok !== true || !Array.isArray(j.fuels) || j.fuels.length > 10) return null;
    const date = safeDate(j.date);
    // Pranohen VETEM llojet e njohura te karburantit dhe numra realë; çdo tekst tjeter injorohet
    const fuels = j.fuels
      .filter((f) => typeof f?.key === "string" && f.key in KEYS && typeof f.avg === "number" && Number.isFinite(f.avg) && f.avg > 0.2 && f.avg < 5)
      .map((f) => ({ key: f.key as string, name: KEYS[f.key as string][1], avg: Math.round(Number(f.avg) * 1000) / 1000, date: safeDate(f.date) || date }));
    if (!fuels.length) return null;
    return { date: date || fuels[0].date, fuels };
  } catch {
    return null;
  }
}

/* Vetem data ne formatin 2026-12-16 (ose me ore ISO); cdo gje tjeter hidhet */
function safeDate(v: unknown): string {
  const s = typeof v === "string" ? v.trim() : "";
  return /^\d{4}-\d{2}-\d{2}(T[\d:.]+(Z|[+-]\d{2}:?\d{2})?)?$/.test(s) ? s : "";
}

const MUAJT = ["janar", "shkurt", "mars", "prill", "maj", "qershor", "korrik", "gusht", "shtator", "tetor", "nëntor", "dhjetor"];
/* "2026-12-13" -> "13 dhjetor 2026" */
export function feedDateLabel(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
  return m && MUAJT[Number(m[2]) - 1] ? `${Number(m[3])} ${MUAJT[Number(m[2]) - 1]} ${m[1]}` : "";
}

/* ---- Pershtatja per pjeset e tjera te portalit (lib/services, /api/sherbime, admin) ----
   VETEM vlera e sotme: pa mesatare 7/30 dite, pa ndryshime, pa seri. */
export type NaftaTrend = {
  key: "dizel" | "benzine" | "gaz" | "dizelPremium" | "benzinePremium";
  label: string;
  today: number;
};
export type NaftaSot = { dizel: string; benzine: string; gaz: string; dizelPremium: string; benzinePremium: string; updated: string; trends?: NaftaTrend[] };

const KEYS: Record<string, [NaftaTrend["key"], string]> = {
  diesel: ["dizel", "Dizel"],
  petrol: ["benzine", "Benzinë"],
  lpg: ["gaz", "Gaz (LPG)"],
  diesel_premium: ["dizelPremium", "Dizel Premium"],
  petrol_premium: ["benzinePremium", "Benzinë Premium"],
};
const ORDER: NaftaTrend["key"][] = ["dizel", "benzine", "gaz", "dizelPremium", "benzinePremium"];

export async function getNaftaSot(): Promise<NaftaSot | null> {
  const feed = await getNaftaFeed();
  if (!feed) return null;
  const out: NaftaSot = { dizel: "", benzine: "", gaz: "", dizelPremium: "", benzinePremium: "", updated: feedDateLabel(feed.date), trends: [] };
  for (const f of feed.fuels) {
    const m = KEYS[f.key];
    if (!m) continue;
    out[m[0]] = f.avg.toFixed(2);
    out.trends!.push({ key: m[0], label: m[1], today: f.avg });
  }
  out.trends!.sort((a, b) => ORDER.indexOf(a.key) - ORDER.indexOf(b.key));
  return out.trends!.length ? out : null;
}
