"use client";
/* Koka e Tempulli Tech: e njejta strukture si te tempulli.info (logo + rreshti i rubrikave), me ngjyren e gjelber */
import TechHeaderTools from "./TechHeaderTools";
import { TECH_SHOW } from "../lib/techFlags";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import TempulliLogo from "./TempulliLogo";
import ThemeSwitch from "./ThemeSwitch";
import ThemeGuard from "./ThemeGuard";
import EditionButtons from "./EditionButtons";
import EditionPicker from "./EditionPicker";

import { EmojiText } from "./LineIcon";
type NavItem = { href: string; label: string; sub?: [string, string][] };
const NAV_ALL: NavItem[] = [
  { href: "/teknologji", label: "Kryesore" },
  {
    href: "/teknologji/telefona",
    label: "Telefona",
    sub: [
      ["/teknologji/telefona", "Të gjithë telefonat"],
      ["/teknologji/telefona#gjej", "Gjej telefonin"],
      ["/teknologji/krahaso", "Krahaso telefonat"],
      ["/teknologji/tema/telefona", "Lajme për telefona"],
    ],
  },
  {
    href: "/teknologji/kompjutera",
    label: "Kompjutera",
    sub: [
      ["/teknologji/kompjutera#laptopet", "Laptopët"],
      ["/teknologji/kompjutera#pc-builder", "Ndërto PC-në"],
      ["/teknologji/kompjutera#ku-ta-blej", "Ku ta blej"],
      ["/teknologji/tema/kompjutera", "Lajme për kompjutera"],
    ],
  },
  { href: "/teknologji/tema/ai", label: "AI" },
  { href: "/teknologji/tema/si-ta-besh", label: "Si ta bësh" },
  { href: "/teknologji/tema/mashtrime", label: "Mashtrime" },
  ...(TECH_SHOW.ofertat ? [{ href: "/teknologji/ofertat", label: "Ofertat" }] : []),
  { href: "/teknologji/tema/lojera", label: "Lojëra" },
  { href: "/teknologji/tema/vetura", label: "Vetura" },
  {
    href: "/teknologji/tema/recensione",
    label: "Cilin ta blej?",
    sub: [
      ["/teknologji/tema/recensione", "Testet tona"],
      ["/teknologji/tema/krahasime", "Ky apo ai? – krahasime"],
      ["/teknologji/krahaso", "Krahaso telefonat vetë"],
    ],
  },
  { href: "/evente", label: "Evente" },
  { href: "/teknologji#tregjet", label: "Tregjet" },
];
const SHOP_ALL = [
  { href: "/teknologji/shop", label: "Tech Shop" },
  { href: "/teknologji/partneret", label: "Servise" },
];
// Pjeset e fshehura (lib/techFlags.ts)
const HIDDEN = new Set([
  ...(TECH_SHOW.lojera ? [] : ["/teknologji/tema/lojera"]),
  ...(TECH_SHOW.vetura ? [] : ["/teknologji/tema/vetura"]),
  ...(TECH_SHOW.evente ? [] : ["/evente"]),
  ...(TECH_SHOW.tregjet ? [] : ["/teknologji#tregjet"]),
  ...(TECH_SHOW.shop ? [] : ["/teknologji/shop"]),
  ...(TECH_SHOW.servise ? [] : ["/teknologji/partneret"]),
]);
const NAV = NAV_ALL.filter((n) => !HIDDEN.has(n.href));
const SHOP = SHOP_ALL.filter((n) => !HIDDEN.has(n.href));

export default function TechHeader() {
  const path = usePathname() || "";
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");

  // menyja mbyllet kur ndryshon faqja
  const [lastPath, setLastPath] = useState(path);
  if (path !== lastPath) {
    setLastPath(path);
    setOpen(false);
  }
  const isOn = (h: string) => {
    if (h.includes("#")) return false;
    return h === "/teknologji" ? path === h : path.startsWith(h);
  };
  // Cdo klik ne nje link te kokes mbyll menyne; linqet me # (p.sh. #rezultatet) ne te njejten faqe rreshqasin te seksioni
  const onHeaderClick = (e: React.MouseEvent) => {
    const a = (e.target as HTMLElement).closest("a");
    if (!a) return;
    setOpen(false);
    const href = a.getAttribute("href") || "";
    const [base, hash] = href.split("#");
    if (!hash || base !== path) return;
    const el = document.getElementById(hash);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(null, "", `#${hash}`);
  };
  const link = (h: string) => `tp-t-navlink relative shrink-0 py-1 ${isOn(h) ? "tp-t-navlink-on" : ""}`;

  return (
    <header className="tp-t-head sticky top-0 z-50" onClickCapture={onHeaderClick}>
      <ThemeGuard />
      <div className="relative z-[60] mx-auto flex h-[70px] max-w-[1280px] items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-0.5 sm:gap-1">
          <Link href="/teknologji" aria-label="Tempulli Tech – Kryesore" className="shrink-0 text-[19px] tracking-[-0.065em] min-[400px]:text-[21px] sm:text-[30px]">
            <span className="sm:hidden"><TempulliLogo variant="tech" size={24} /></span>
            <span className="hidden sm:inline"><TempulliLogo variant="tech" size={30} /></span>
          </Link>
          <div className="shrink-0"><EditionPicker tech /></div>
        </div>
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {/* Ikonat (si 9to5Mac): Na ndiq, Dërgo lajm, Krahaso, Si ta rregulloj, Light/Dark, Kërko */}
          <TechHeaderTools />
          {/* Kthimi te Tempulli.info */}
          <Link href="/" className="tp-t-back inline-flex h-9 items-center gap-1 whitespace-nowrap rounded-full pl-1 pr-1.5 text-xs font-extrabold sm:gap-2 sm:pl-1.5 sm:pr-4 sm:text-sm" aria-label="Kthehu te Tempulli.info">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="ml-1"><path d="m15 18-6-6 6-6" /></svg>
            <TempulliLogo size={22} showName={false} />
            <span className="hidden sm:inline">Tempulli.info</span>
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? "Mbyll menynë" : "Hap menynë"}
            className="tp-t-iconbtn flex h-10 w-10 items-center justify-center rounded-full"
          >
            {open ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
            )}
          </button>
        </div>
      </div>

      {/* Rreshti i rubrikave: emrat me shigjete hapin menyne e vogel (desktop), vija e gjelber = faqja aktuale */}
      <nav aria-label="Tempulli Tech" className="tp-tnav mx-auto flex max-w-[1280px] items-center gap-6 overflow-x-auto whitespace-nowrap px-4 pb-2.5 pt-1 text-[15px] font-semibold [scrollbar-width:none] sm:gap-8 sm:px-6 lg:overflow-visible">
        {NAV.map((n) => (
          <div key={n.href} className="tp-tnav-item relative shrink-0">
            <Link href={n.href} className={`${link(n.href)} inline-flex items-center gap-1`}>
              {n.label}
              {n.sub && (
                <svg className="tp-tnav-chev hidden lg:block" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
              )}
            </Link>
            {n.sub && (
              <div className="tp-tnav-drop tp-keep-dark absolute left-[-14px] top-full z-50 hidden min-w-[220px] pt-3 lg:block">
                <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0f1311] py-2 shadow-2xl">
                  {n.sub.map(([h, l]) => (
                    <Link key={h + l} href={h} className="block px-4 py-2.5 text-[14px] font-semibold text-white/80 hover:bg-white/5 hover:text-white">{l}</Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
        {SHOP.length > 0 && <span className="tp-t-muted shrink-0" aria-hidden="true">|</span>}
        {SHOP.map((n) => (
          <Link key={n.href} href={n.href} className={link(n.href)}>{n.label}</Link>
        ))}
      </nav>

      {open && (
        <div className="tp-t-menu tp-keep-dark absolute inset-x-0 top-full max-h-[calc(100dvh-110px)] overflow-y-auto shadow-2xl">
          <div className="mx-auto grid max-w-[1280px] gap-x-10 gap-y-8 px-4 py-6 sm:px-6 md:grid-cols-2 md:py-8 lg:grid-cols-3">
            <section className="md:col-span-2 lg:col-span-3">
              <TechHeaderTools menu onPick={() => setOpen(false)} />
              <form
                role="search"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}&ed=tech`);
                }}
              >
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Kërko në Tempulli…" aria-label="Kërko" className="tp-t-field w-full rounded-xl px-4 py-3 text-[15px]" />
              </form>
            </section>
            <section>
              <p className="tp-t-label">Tempulli Tech</p>
              <div className="grid grid-cols-2 gap-2">
                {[...NAV, ...SHOP].map((n) => (
                  <Link key={n.href} href={n.href} className="tp-t-card flex items-center justify-between rounded-lg px-4 py-3 text-[15px] font-semibold">
                    <span className="tp-t-title">{n.label}</span>
                    <span className="tp-t-muted">→</span>
                  </Link>
                ))}
              </div>
            </section>
            <section>
              <p className="tp-t-label">Lajmet e Tempullit</p>
              <EditionButtons tech onPick={() => setOpen(false)} />
              <p className="tp-t-label mt-7">Për bizneset</p>
              <div className="grid gap-1">
                <Link href="/teknologji/partneret/regjistrohu" className="tp-t-title rounded-lg px-1 py-1.5 font-semibold">Bëhu partner (servis, mobile shop) →</Link>
                <Link href="/reklamo" className="tp-t-title rounded-lg px-1 py-1.5 font-semibold">Reklamo te Tempulli Tech →</Link>
              </div>
            </section>
            <section>
              <ThemeSwitch label="Pamja" labelClass="tp-t-label" className="mb-7" />
              <p className="tp-t-label">Shërbime</p>
              <div className="grid gap-1">
                {[
                  ["/te-ruajturat", "🔖 Lajmet e ruajtura"],
                  ["/kufiri", "Kufiri sot"],
                  ["/shit-bli", "Shit–Bli"],
                  ["/pune", "Punë"],
                  ["/paga", "Paga neto"],
                  ["/rruga", "Sa kushton rruga"],
                ].map(([h, l]) => (
                  <Link key={h} href={h} className="tp-t-title rounded-lg px-1 py-1.5 font-semibold"><EmojiText text={l} /></Link>
                ))}
              </div>

            </section>
          </div>
        </div>
      )}
    </header>
  );
}
