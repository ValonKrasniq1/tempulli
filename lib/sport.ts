/* Tempulli Sport: temat dhe leximi i lajmeve sportive */
import { supabase } from "./supabase";
import { RUBRIKAT, rubrikaFilter } from "./rubrikat";

export type SportPost = { id: string; title: string; slug: string; image_url: string | null; lead: string | null; created_at: string };
export type SportTopic = { slug: string; name: string; desc: string; words: string[] };

export const SPORT_TOPICS: SportTopic[] = [
  { slug: "futboll", name: "Futboll", desc: "Lajmet e futbollit: ligat evropiane, transferimet dhe ndeshjet e mëdha.", words: ["futboll", "gol", "ndeshj", "transferim", "trajner", "premier league", "la liga", "serie a", "bundesliga", "real madrid", "barcelona", "manchester", "liverpool", "arsenal", "chelsea", "juventus", "milan", "inter", "bayern", "psg"] },
  { slug: "kombetarja", name: "Kombëtarja", desc: "Kombëtarja e Kosovës dhe e Shqipërisë: ndeshjet, ftesat dhe kualifikimet.", words: ["kombëtar", "kombetar", "dardan", "kuqezi", "kuq e zi", "ffk", "fshf", "përzgjedhës", "perzgjedhes"] },
  { slug: "superliga", name: "Superliga e Kosovës", desc: "Superliga e Kosovës: rezultatet, klubet dhe lajmet e futbollit vendor.", words: ["superlig", "ballkani", "prishtina", "drita", "malisheva", "llapi", "gjilani", "dukagjini", "ferizaj", "suhareka", "feronikeli", "kampionati i kosovës"] },
  { slug: "champions-league", name: "Champions League", desc: "Liga e Kampionëve dhe garat evropiane: Champions League, Europa dhe Conference League.", words: ["champions league", "liga e kampionëve", "europa league", "conference league", "uefa"] },
  { slug: "shqiptaret-ne-bote", name: "Shqiptarët në botë", desc: "Sportistët shqiptarë që luajnë jashtë: futbollistët, boksierët dhe kampionët tanë në botë.", words: ["xhaka", "muriqi", "rrahmani", "asllani", "broja", "hysaj", "bajrami", "zhegrova", "rashica", "berisha", "uzuni", "shqiptar"] },
  { slug: "basketboll", name: "Basketboll", desc: "Basketboll: NBA, Euroleague dhe basketbolli në Kosovë e Shqipëri.", words: ["basketboll", "nba", "euroleague", "eurolig", "fiba"] },
  { slug: "lugina", name: "Sporti në Luginë", desc: "Sporti në Luginën e Preshevës: klubet e Preshevës, Bujanocit e Medvegjës dhe sportistët e Luginës.", words: ["preshev", "bujanoc", "medvegj", "lugin"] },
  { slug: "formula-1", name: "Formula 1", desc: "Formula 1: garat, pilotët dhe renditja e kampionatit.", words: ["formula 1", "formula-1", "f1", "verstappen", "hamilton", "leclerc", "norris", "grand prix"] },
  { slug: "tenis", name: "Tenis", desc: "Tenis: turnetë e Grand Slam-it, ATP dhe WTA.", words: ["tenis", "djokovic", "alcaraz", "sinner", "wimbledon", "roland garros", "us open", "australian open", "atp", "wta"] },
  { slug: "boks-mma", name: "Boks & MMA", desc: "Boks dhe MMA: meçet, titujt dhe luftëtarët shqiptarë.", words: ["boks", "mma", "ufc", "meç", "titull botëror", "k.o."] },
];
export const sportTopic = (slug: string) => SPORT_TOPICS.find((t) => t.slug === slug);

// i njejti filter si faqja e vjeter e rubrikes Sport
const SPORT_RUBRIKA = RUBRIKAT.find((r) => r.slug === "sport");
const SPORT_FILTER = SPORT_RUBRIKA ? rubrikaFilter(SPORT_RUBRIKA) : "category.ilike.%sport%";
const FIELDS = "id,title,slug,image_url,lead,created_at";

export async function getSportPosts(limit = 40, offset = 0) {
  const { data } = await supabase
    .from("posts")
    .select(FIELDS)
    .eq("status", "published")
    .or(SPORT_FILTER)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);
  return (data as SportPost[] | null) || [];
}

export async function getTopicPosts(slug: string, limit = 36) {
  const t = sportTopic(slug);
  if (!t) return [];
  // merren lajmet sportive me te fundit dhe filtrohen sipas fjaleve te temes
  const all = await getSportPosts(300);
  const words = t.words.map((w) => w.toLowerCase());
  return all.filter((p) => {
    const txt = `${p.title} ${p.lead || ""}`.toLowerCase();
    return words.some((w) => (w.length <= 3 ? new RegExp(`\\b${w.replace(/\./g, "\\.")}\\b`).test(txt) : txt.includes(w)));
  }).slice(0, limit);
}

export const ago = (d: string) => {
  const m = Math.max(1, Math.round((Date.now() - new Date(d).getTime()) / 60000));
  return m < 60 ? `${m} min` : m < 1440 ? `${Math.round(m / 60)} orë` : `${Math.round(m / 1440)} ditë`;
};
export const hhmm = (d: string) => new Date(d).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Europe/Belgrade" });
