"use client";
/* Shiriti "Trending/TREND" poshte menyse (Tech, Tempulli, Lugina): temat i shkruan admini (Pamja & funksionet).
   Rreshti "Teksti | /linku" -> lidhje; vetem "Teksti" -> kerkimi per ate teme. */
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

type Item = { label: string; href: string };
const FALLBACK: Item[] = [
  { label: "Si ta bësh", href: "/teknologji/tema/si-ta-besh" },
  { label: "Mashtrime online", href: "/teknologji/tema/mashtrime" },
  { label: "Krahaso telefonat", href: "/teknologji/krahaso" },
  { label: "Gjej telefonin", href: "/teknologji/telefona#gjej" },
  { label: "AI në shqip", href: "/teknologji/tema/ai" },
];

/* Temat qe kane faqen e vet shkojne aty (Kufiri -> /kufiri); te tjerat -> kerkimi vetem ne tituj */
const TOPIC_PAGES: Record<string, string> = {
  kufiri: "/kufiri", "kufiri sot": "/kufiri", "kufiri live": "/kufiri",
  nafta: "/nafta", "nafta sot": "/nafta", karburanti: "/nafta",
  rryma: "/rryma", "rryma sot": "/rryma", "nderprerjet e rrymes": "/rryma",
  moti: "/moti", "moti sot": "/moti",
  sport: "/sport", "tempulli sport": "/sport",
  tech: "/teknologji", teknologji: "/teknologji", "tempulli tech": "/teknologji",
  lugina: "/lugina", "lugina e presheves": "/lugina",
  kosova: "/kosove", diaspora: "/diaspora", rajoni: "/rajoni", bota: "/bota", ekonomi: "/ekonomi",
  shendeti: "/shendeti", magazina: "/magazina", kulture: "/kulture", kuriozitete: "/kuriozitete",
  pune: "/pune", "shit-bli": "/shit-bli", video: "/video", shengen: "/shengen", paga: "/paga",
};
const norm = (t: string) => t.toLowerCase().replace(/ë/g, "e").replace(/ç/g, "c").replace(/\s+/g, " ").trim();
export function topicHref(label: string, ed = "") {
  return TOPIC_PAGES[norm(label)] || `/search?q=${encodeURIComponent(label)}&in=t${ed ? `&ed=${ed}` : ""}`;
}

/* Titull i shkurter per shiritin: pjesa para ":" nese eshte e shkurter, perndryshe 4 fjalet e para */
function shortTitle(t: string) {
  const clean = (t || "").replace(/[„“"«»]/g, "").trim();
  const head = clean.split(/[:–—|]/)[0].trim();
  const base = head.split(/\s+/).length <= 4 && head.length >= 4 ? head : clean;
  // deri 5 fjale, pa perfunduar me parafjale/lidhez ("FC Besa Futsal nga" -> "FC Besa Futsal")
  const STOP = new Set(["nga", "në", "ne", "me", "e", "i", "të", "te", "për", "per", "dhe", "se", "që", "qe", "si", "pa", "mbi", "nën", "prej", "pas", "para", "deri", "ka", "do", "u", "një", "nje", "ku", "kur", "edhe", "apo", "ose", "tek"]);
  const w = base.replace(/[,.;!?]+/g, "").split(/\s+/).slice(0, 5);
  while (w.length > 2 && STOP.has(w[w.length - 1].toLowerCase())) w.pop();
  return w.join(" ");
}

/* Automatikisht (si Euronews "TREND"): temat (etiketat) e lajmeve me te lexuara, te renditura sipas leximeve.
   Nese lajmet s'kane etiketa: titulli i shkurtuar i lajmit. Te Lugina/Sport vetem lajmet e atij edicioni. */
const GENERIC = new Set(["lajme", "lajmi", "kosova", "kosovë", "kosove", "bota", "rajoni", "ekonomi", "sport", "sporti", "shëndeti", "magazina", "kulturë", "tech", "teknologji", "diaspora", "shqipëria", "lugina", "lugina e preshevës", "aktualitet", "tempulli", "breaking", "video", "foto"]);
type P = { slug: string; title: string; category: string | null; subcategory: string | null; tags: string[] | null };
async function autoTopics(ed: string, limit: number): Promise<Item[]> {
  const wide = ed === "lugina" || ed === "sport";
  const { data: top } = await supabase.rpc("get_most_read", { p_hours: wide ? 168 : 24, p_limit: wide ? 80 : 40 });
  const ranked = ((top as { slug: string; views: number }[]) || []).filter((x) => x.slug);
  const { data: posts } = ranked.length
    ? await supabase.from("posts").select("slug,title,category,subcategory,tags").eq("status", "published").in("slug", ranked.map((x) => x.slug))
    : { data: [] };
  const by = new Map(((posts as P[]) || []).map((p) => [p.slug, p]));
  const fits = (p: P) => {
    const cat = `${p.category || ""} ${p.subcategory || ""}`;
    return ed === "lugina" ? /lugin/i.test(cat) : ed === "sport" ? /sport/i.test(cat) : true;
  };
  // 1) etiketat me me shume lexime
  const score = new Map<string, { label: string; n: number }>();
  const firstArticle = new Map<string, string>();
  for (const r of ranked) {
    const p = by.get(r.slug);
    if (!p || !fits(p)) continue;
    for (const t of (p.tags || []).slice(0, 6)) {
      const label = t.trim();
      const k = label.toLowerCase();
      if (label.length < 3 || label.length > 28 || GENERIC.has(k)) continue;
      const cur = score.get(k) || { label, n: 0 };
      cur.n += Number(r.views) || 1;
      score.set(k, cur);
      if (!firstArticle.has(k)) firstArticle.set(k, `/${p.slug}`);
    }
  }
  // pa dyfishime: "Kamberi" nuk del kur ka "Shaip Kamberi" (dhe anasjelltas)
  const picked: string[] = [];
  for (const [k] of [...score.entries()].sort((a, b) => b[1].n - a[1].n)) {
    if (picked.some((p) => p.includes(k) || k.includes(p))) continue;
    picked.push(k);
    if (picked.length >= limit) break;
  }
  const out: Item[] = picked.map((k) => ({ label: score.get(k)!.label, href: topicHref(score.get(k)!.label, ed) }));
  // 2) plotesim: titujt e lajmeve me te lexuara / me te reja
  const add = (p: P) => {
    if (out.length < limit && !out.some((x) => x.href === `/${p.slug}`)) out.push({ label: shortTitle(p.title), href: `/${p.slug}` });
  };
  for (const r of ranked) {
    const p = by.get(r.slug);
    if (p && fits(p)) add(p);
  }
  if (out.length < limit && wide) {
    const pat = ed === "lugina" ? "%lugin%" : "%sport%";
    const { data: fresh } = await supabase.from("posts").select("slug,title,category,subcategory,tags").eq("status", "published").or(`category.ilike.${pat},subcategory.ilike.${pat}`).order("created_at", { ascending: false }).limit(12);
    for (const p of (fresh as P[]) || []) add(p);
  }
  return out;
}

/* "Teksti | /linku" – nje rresht per lidhje */
export function parseTrending(v: string | null | undefined, ed = ""): Item[] {
  return (v || "")
    .split("\n")
    .map((l) => l.split("|").map((x) => x.trim()))
    .map(([l, h]) => [l, h || topicHref(l || "", ed)])
    .filter(([l, h]) => l && (h.startsWith("/") || h.startsWith("https://")))
    .slice(0, 8)
    .map(([label, href]) => ({ label, href }));
}

export default function TrendingBar({ settingKey = "tech_trending", ed = "", label = "Trending", color = "#34c47e", ink = "#06180e", fallback = FALLBACK, dark = false, auto = false }: { settingKey?: string; ed?: string; label?: string; color?: string; ink?: string; fallback?: Item[]; dark?: boolean; auto?: boolean }) {
  const [items, setItems] = useState<Item[]>(fallback);
  useEffect(() => {
    supabase
      .from("site_settings")
      .select("value")
      .eq("key", settingKey)
      .maybeSingle()
      .then(({ data }) => {
        const list = parseTrending((data as { value?: string } | null)?.value, ed);
        if (!auto) {
          if (list.length) setItems(list);
          return;
        }
        // Temat e adminit dalin te parat; pjesa tjeter mbushet vete me me te lexuarat (gjithsej 6)
        const MAX = 6;
        if (list.length >= MAX) return setItems(list.slice(0, MAX));
        autoTopics(ed, MAX)
          .then((more) => {
            const seen = new Set(list.map((x) => x.href));
            setItems([...list, ...more.filter((x) => !seen.has(x.href))].slice(0, MAX));
          })
          .catch(() => list.length && setItems(list));
      });
  }, [settingKey, ed, auto]);
  if (!items.length) return null;
  return (
    <div className="border-b" style={{ borderColor: "rgba(127,127,127,.15)" }}>
      <div className="mx-auto flex max-w-[1280px] items-center gap-4 overflow-x-auto whitespace-nowrap px-4 py-2.5 text-sm [scrollbar-width:none] sm:px-6">
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold" style={{ background: color, color: ink }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3 17 6-6 4 4 8-8M15 7h6v6" /></svg>
          {label}
        </span>
        {items.map((it, i) => (
          <span key={it.href + i} className="flex shrink-0 items-center gap-4">
            {i > 0 && <span className="h-4 w-px shrink-0" style={{ background: "rgba(127,127,127,.3)" }} aria-hidden="true" />}
            <Link href={it.href} className={`${dark ? "text-[#c7d3e9] hover:text-white" : ed === "sport" ? "tp-t-muted hover:text-[#3b82f6]" : "tp-t-muted hover:text-[#34c47e]"} font-semibold transition-colors inline-block max-w-[240px] truncate align-bottom`} title={it.label}>{it.label}</Link>
          </span>
        ))}
      </div>
    </div>
  );
}
