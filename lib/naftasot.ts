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
    });
    if (!res.ok) return null;
    const j = (await res.json()) as FeedResponse;
    if (j?.ok !== true || !Array.isArray(j.fuels)) return null;
    const fuels = j.fuels
      .filter((f) => typeof f?.avg === "number" && f.avg > 0.2 && f.avg < 5 && typeof f.name === "string")
      .map((f) => ({ key: String(f.key || ""), name: String(f.name), avg: Number(f.avg), date: String(f.date || j.date || "") }));
    if (!fuels.length) return null;
    return { date: String(j.date || fuels[0].date || ""), fuels };
  } catch {
    return null;
  }
}

const MUAJT = ["janar", "shkurt", "mars", "prill", "maj", "qershor", "korrik", "gusht", "shtator", "tetor", "nëntor", "dhjetor"];
/* "2026-12-13" -> "13 dhjetor 2026" */
export function feedDateLabel(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
  return m ? `${Number(m[3])} ${MUAJT[Number(m[2]) - 1]} ${m[1]}` : iso || "";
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
