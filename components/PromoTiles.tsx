"use client";
/* "Më shumë se lajme" – blloku me kutia te klikueshme (nen meny, ne vendin e Billboard-it).
   Admin → Pamja & funksionet → "Më shumë se lajme": menyra (off / vetem kur s'ka reklame / gjithmone) dhe kutite.
   Rreshti: Titulli | Nentitulli | /linku | ikona  (ikonat: pin, shop, pune, kalendar, kalkulator, vetura, telefon, shkarko, video, nafta, rryma, moti, live) */
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

type Tile = { title: string; sub: string; href: string; icon: string };
export const PROMO_DEFAULT = `Kufiri live | Pritjet çdo minutë | /kufiri | live
Shit-Bli | Falas, me foto | /shit-bli | shop
Punë | Gjej ose posto | /pune | pune
Evente | Çka ndodh në Kosovë | /evente | kalendar
Kalkulatori | Paga & rruga | /paga | kalkulator
Autosallonet | Me ✓ verifikim | /autosallone | vetura
Tempulli Tech | Telefona & krahasime | /teknologji | telefon
Aplikacioni | Falas në telefon | /app | shkarko`;

/* Ikonat: pllake me gradient (si ikonat e aplikacioneve) + figure e bardhe me dy tone */
type Ic = { c: [string, string]; fill?: string; d: string };
const ICONS: Record<string, Ic> = {
  live: { c: ["#ff4d64", "#c2102f"], fill: "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11Z", d: "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11ZM12 7.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Z" },
  pin: { c: ["#ff4d64", "#c2102f"], fill: "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11Z", d: "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11ZM12 7.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Z" },
  shop: { c: ["#fbbf24", "#d97706"], fill: "M5 10h14v9.5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1Z", d: "M4 10V19.5a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V10M3 9.5 4.7 4.4a1.3 1.3 0 0 1 1.2-.9h12.2a1.3 1.3 0 0 1 1.2.9L21 9.5a2.4 2.4 0 0 1-4.5 1 2.4 2.4 0 0 1-4.5 0 2.4 2.4 0 0 1-4.5 0A2.4 2.4 0 0 1 3 9.5ZM10 20.5v-4.5h4v4.5" },
  pune: { c: ["#a78bfa", "#6d28d9"], fill: "M3.5 8h17v11a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1Z", d: "M3.5 8h17v11a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1ZM9 8V5.8A1.3 1.3 0 0 1 10.3 4.5h3.4A1.3 1.3 0 0 1 15 5.8V8M3.5 13h17M11 13v2h2v-2" },
  kalendar: { c: ["#f472b6", "#be185d"], fill: "M4 9h16v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1Z", d: "M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1ZM4 9.5h16M8 3v4M16 3v4M8.5 13.5h2M13.5 13.5h2M8.5 16.5h2" },
  kalkulator: { c: ["#2dd4bf", "#0f766e"], fill: "M7 3.5h10a1 1 0 0 1 1 1V9H6V4.5a1 1 0 0 1 1-1Z", d: "M7 3.5h10a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1ZM6 9h12M9 12.5h.01M12 12.5h.01M15 12.5h.01M9 16h.01M12 16h.01M15 16h.01" },
  vetura: { c: ["#60a5fa", "#1d4ed8"], fill: "M5.5 15.5 7 10.5h10l1.5 5Z", d: "M4 15.5h16v2.5H4ZM5.5 15.5 7 10.5a1.5 1.5 0 0 1 1.4-1h7.2a1.5 1.5 0 0 1 1.4 1l1.5 5M7 18v1.5M17 18v1.5M7.5 13h.01M16.5 13h.01" },
  telefon: { c: ["#4ade80", "#15803d"], fill: "M7.5 3h9a1.5 1.5 0 0 1 1.5 1.5v15a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 19.5v-15A1.5 1.5 0 0 1 7.5 3Z", d: "M7.5 3h9a1.5 1.5 0 0 1 1.5 1.5v15a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 19.5v-15A1.5 1.5 0 0 1 7.5 3ZM10.5 18h3M10 5.5h4" },
  shkarko: { c: ["#94a3b8", "#334155"], fill: "M5 15h14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1Z", d: "M12 3.5v11M7.5 10 12 14.5 16.5 10M5 15v4a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4" },
  video: { c: ["#c084fc", "#7e22ce"], fill: "M4 6.5h11v11H4Z", d: "M5 6.5h9a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1ZM15 10.5l5-3v9l-5-3" },
  nafta: { c: ["#fb923c", "#c2410c"], fill: "M5 9h9v11H5Z", d: "M5 20V5a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v15M4 20h11M5 9h9M14 9.5h1.5a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 0 3 0V8l-3-3" },
  rryma: { c: ["#facc15", "#ca8a04"], fill: "M13 3 5 14h6l-1 7 8-11h-6Z", d: "M13 3 5 14h6l-1 7 8-11h-6l1-7Z" },
  moti: { c: ["#38bdf8", "#0369a1"], fill: "M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z", d: "M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8ZM12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.5 12h2M19.5 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" },
};
export function PromoIcon({ name, size = 40 }: { name: string; size?: number }) {
  const ic = ICONS[name] || ICONS.pin;
  return (
    /* Nje stil i vetem (pa shume ngjyra): pllake e erret, figura ne te kuqen e Tempullit */
    <span className="relative grid shrink-0 place-items-center" style={{ width: size, height: size, borderRadius: size * 0.3, background: "linear-gradient(160deg, #262930, #16181c)", border: "1px solid rgba(255,255,255,.08)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.06)" }}>
      <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        {ic.fill && <path d={ic.fill} fill="#f04b68" fillOpacity=".16" />}
        <path d={ic.d} stroke="#f04b68" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {name === "live" && (
        <span className="absolute -right-1 -top-1 grid h-3.5 w-3.5 place-items-center rounded-full" style={{ background: "#0f1114" }}>
          <span className="h-2 w-2 animate-pulse rounded-full" style={{ background: "#ff2a3d", boxShadow: "0 0 6px #ff2a3d" }} />
        </span>
      )}
    </span>
  );
}

export function parsePromo(v: string): Tile[] {
  return v
    .split("\n")
    .map((l) => l.split("|").map((x) => x.trim()))
    .filter(([t, , h]) => t && h && (h.startsWith("/") || h.startsWith("https://")))
    .slice(0, 8)
    .map(([title, sub, href, icon]) => ({ title, sub: sub || "", href, icon: (icon || "pin").toLowerCase() }));
}

let cache: { mode: string; tiles: Tile[] } | null = null;
let pending: Promise<{ mode: string; tiles: Tile[] }> | null = null;
function loadPromo() {
  if (cache) return Promise.resolve(cache);
  pending ??= Promise.resolve(
    supabase.from("site_settings").select("key,value").in("key", ["promo_mode", "promo_tiles"])
  ).then(({ data }) => {
    const rows = (data as { key: string; value: string | null }[]) || [];
    const get = (k: string) => rows.find((r) => r.key === k)?.value || "";
    const tiles = parsePromo(get("promo_tiles") || PROMO_DEFAULT);
    cache = { mode: get("promo_mode") || "fallback", tiles: tiles.length ? tiles : parsePromo(PROMO_DEFAULT) };
    return cache;
  });
  return pending;
}

/* when="fallback": del vetem kur s'ka Billboard; when="always": del gjithmone (menyra "always") */
export default function PromoTiles({ when }: { when: "fallback" | "always" }) {
  const [d, setD] = useState<{ mode: string; tiles: Tile[] } | null>(cache);
  useEffect(() => {
    let alive = true;
    loadPromo().then((x) => alive && setD(x)).catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  if (!d || d.mode === "off") return null;
  if (when === "always" && d.mode !== "always") return null;
  if (when === "fallback" && d.mode !== "fallback") return null;

  return (
    <section aria-label="Më shumë se lajme" className="tp-box overflow-hidden rounded-2xl" style={{ background: "radial-gradient(120% 160% at 100% 100%, rgba(212,28,61,.18), transparent 55%), #0f1114", border: "1px solid rgba(255,255,255,.07)" }}>
      <div className="grid items-center gap-4 p-4 sm:p-5 lg:grid-cols-[190px_minmax(0,1fr)] lg:gap-6 lg:px-7 2xl:grid-cols-[220px_minmax(0,1fr)_190px]">
        <div className="flex items-center justify-between gap-3 lg:block">
          <p className="text-[26px] font-black leading-[1.02] tracking-tight text-white lg:text-[34px]">
            Më shumë <br className="hidden lg:block" />
            se <span className="text-[#f04b68]">lajme.</span>
          </p>
          <span className="text-xs font-semibold text-white/50 lg:hidden">Kosovë · Luginë · Diasporë</span>
        </div>
        <div className="-mx-1 flex snap-x gap-2.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none] sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-4">
          {d.tiles.map((t) => (
            <Link key={t.href + t.title} href={t.href} className="group flex min-w-[200px] shrink-0 snap-start items-center gap-2.5 rounded-xl px-3 py-2.5 transition sm:min-w-0" style={{ background: "rgba(255,255,255,.04)", border: "1px solid rgba(255,255,255,.08)" }}>
              <PromoIcon name={t.icon} size={38} />
              <span className="min-w-0">
                <b className="block whitespace-nowrap text-[14px] leading-tight text-white group-hover:text-[#ff647e]">{t.title}</b>
                {t.sub && <span className="mt-0.5 block text-[11.5px] font-semibold leading-snug text-white/55">{t.sub}</span>}
              </span>
            </Link>
          ))}
        </div>
        <div className="hidden text-right 2xl:block">
          <p className="text-2xl font-black text-white">tempulli.info</p>
          <p className="mt-1 text-sm font-semibold text-white/55">Kosovë · Luginë · Diasporë</p>
        </div>
      </div>
    </section>
  );
}
