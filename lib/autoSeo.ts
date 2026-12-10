/* Plotesimi automatik i etiketave, SEO dhe pershkrimit te fotos nga teksti i lajmit */
import { ALL_CITIES } from "./marketplace";

export function plain(html: string) {
  return (html || "")
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<br\s*\/?>|<\/(p|h[1-6]|li|div)>/gi, ". ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/\s+/g, " ")
    .replace(/(\.\s*){2,}/g, ". ")
    .trim();
}

function cut(text: string, max: number, dots = false) {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const room = dots ? max - 1 : max;
  // preferohet fundi i nje fjalie, pastaj fundi i nje fjale
  const part = t.slice(0, room);
  const sentence = part.lastIndexOf(". ");
  if (sentence > room * 0.6) return part.slice(0, sentence + 1);
  const space = part.lastIndexOf(" ");
  return part.slice(0, space > 0 ? space : room).replace(/[,;:–-]+$/, "") + (dots ? "…" : "");
}

// Titulli per Google: i plote deri ne 70 shenja; me i gjate shkurtohet ne fund te fjales,
// pa mbetur ne fjale lidhese si "në", "e", "të", "për"
export function autoSeoTitle(title: string) {
  const t = title.trim();
  if (t.length <= 70) return t;
  let out = cut(t, 66).replace(/[\s….,:;–-]+$/, "");
  const SMALL = /\s+(në|e|të|i|dhe|për|me|nga|se|si|që|te|tek|ka|do|u|një|mbi|pas|para|deri|ose|apo)$/i;
  while (SMALL.test(out)) out = out.replace(SMALL, "");
  return out;
}

export function autoSeoDescription(lead: string, content: string) {
  const base = (lead || "").trim() || plain(content);
  return cut(base, 160, true);
}

const PLACES = [
  ...ALL_CITIES,
  "Kosovë", "Shqipëri", "Serbi", "Maqedoni", "Mal i Zi", "Gjermani", "Zvicër", "Austri", "Itali", "Francë", "Greqi", "Turqi",
  "SHBA", "Amerikë", "Rusi", "Ukrainë", "Kinë", "Britani", "Evropë", "BE", "NATO", "OKB", "Kuvendi", "Qeveria", "Lugina e Preshevës", "Diaspora",
];
const STOP = new Set(
  "Ai Ajo Ata Ato Ky Kjo Këta Këto Në Nga Për Me Pas Para Edhe Por Dhe Se Si Kur Ku Çka Cila Cili Pse Tani Sot Dje Nesër Gjatë Deri Mbi Nën Sipas Pra Megjithatë Ndërsa Gjithashtu Kështu Atë Atij Asaj Tyre Saj Tij Një Disa Shumë Pak Të Të gjitha Ishte Është Janë Kanë Kishte Ka Do Mund Duhet Lajmi Foto Video Burimi Tempulli Viti Vitin Muaji Java Javën Dita Ditën Ministri Ministria Presidenti Kryeministri Shteti Shtetet Qyteti Komuna Policia Gjykata Partia Lajme".split(" ")
);

/* Etiketat: vendet e njohura + emrat e pervecem qe perseriten (njerez, institucione, marka) */
export function autoTags(title: string, lead: string, content: string, category?: string) {
  const text = `${title}. ${lead}. ${plain(content)}`;
  const low = text.toLowerCase();
  const out: string[] = [];
  const stem = (t: string) => t.toLowerCase().slice(0, Math.max(4, t.length - 2));
  const add = (t: string) => {
    const v = t.trim();
    if (v.length < 2 || v.length > 40) return;
    // pa dublikata si "Kosovë" + "Kosova" ose "Shqipëri" + "Shqipëria"
    if (!out.some((x) => x.toLowerCase() === v.toLowerCase() || (!x.includes(" ") && !v.includes(" ") && (stem(x).startsWith(stem(v)) || stem(v).startsWith(stem(x)))))) out.push(v);
  };

  // 2) emrat e pervecem: fjale (ose dy fjale) me shkronje te madhe qe s'jane ne fillim te fjalise
  // Format e ndryshme te se njejtes fjale ("Kosova", "Kosovës", "Kosovën") grupohen bashke;
  // mbahet forma qe perdoret me shpesh – asnjehere fjale e prere si "Kosov" apo "Kos".
  const key = (w: string) => (w.includes(" ") ? w.toLowerCase() : w.toLowerCase().slice(0, Math.max(4, w.length - 2)));
  const placeKeys = PLACES.map((p) => key(p));
  const groups = new Map<string, { score: number; forms: Map<string, number> }>();
  const re = /(?<![\p{L}])([A-ZÇË][a-zçë]{2,}(?:\s[A-ZÇË][a-zçë]{2,})?)(?![\p{L}])/gu;
  for (const m of text.matchAll(re)) {
    const name = m[1];
    const before = text.slice(Math.max(0, (m.index ?? 0) - 2), m.index);
    const atStart = (m.index ?? 0) === 0 || /[.!?:"“]\s?$/.test(before);
    // ne fillim te fjalise numerohen vetem emrat me dy fjale (p.sh. "Albin Kurti")
    if (atStart && !name.includes(" ")) continue;
    if (STOP.has(name.split(" ")[0])) continue;
    if (!name.includes(" ") && name.length < 4) continue;
    const k = key(name);
    // vendet shtohen me vete me emrin e sakte (Kosovë, Preshevë…)
    if (!name.includes(" ") && placeKeys.some((pk) => pk.startsWith(k) || k.startsWith(pk))) continue;
    const g = groups.get(k) || { score: 0, forms: new Map<string, number>() };
    g.score += title.includes(name) ? 3 : 1;
    g.forms.set(name, (g.forms.get(name) || 0) + 1);
    groups.set(k, g);
  }
  // bashko grupet ku njeri celes eshte fillimi i tjetrit ("lavr" + "lavrov")
  const keys = [...groups.keys()].sort((a, b) => a.length - b.length);
  for (const k of keys) {
    const parent = keys.find((o) => o !== k && o.length < k.length && !k.includes(" ") && k.startsWith(o) && groups.has(o));
    if (parent && groups.has(k)) {
      const g = groups.get(k)!, pg = groups.get(parent)!;
      pg.score += g.score;
      g.forms.forEach((n, f) => pg.forms.set(f, (pg.forms.get(f) || 0) + n));
      groups.delete(k);
    }
  }
  [...groups.values()]
    .filter((g) => g.score >= 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    // forma me e shkurter = zakonisht pa mbaresa rasore ("Lavrov", jo "Lavrovit")
    .forEach((g) => add([...g.forms.keys()].sort((a, b) => a.length - b.length)[0]));

  // 1) vendet (me rrenje: "Preshevë" gjen edhe "Preshevës", "Preshevën")
  for (const p of PLACES) {
    // "Viti" (qyteti) ngatërrohet me "viti" (vit); shtohet vetem si "Viti" me shkronje te madhe ne mes te fjalise
    if (p === "Viti" && !/[a-zë,]\s(në |nga |)Viti(?![a-zë])/.test(text)) continue;
    const stem = p.length > 5 ? p.toLowerCase().slice(0, p.length - 1) : p.toLowerCase();
    const re = new RegExp(`(^|[^a-zëç])${stem.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i");
    if (re.test(low)) add(p);
  }

  if (category && category !== "Kryesore") add(category);
  return out.slice(0, 8).join(", ");
}

export function autoCaption(sourceName: string) {
  return sourceName.trim() ? `Foto: ${sourceName.trim()}` : "Foto ilustruese";
}
