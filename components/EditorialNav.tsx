"use client";
import ThemeGuard from "./ThemeGuard";
import ServicesLive from "./ServicesLive";
import EditionButtons from "./EditionButtons";
import ThemeSwitch from "./ThemeSwitch";
import SavedCount from "./SavedCount";
import EditionPicker from "./EditionPicker";
import { setEdition } from "../lib/edition";
import EditionPlaces from "./EditionPlaces";
import { RUBRIKAT } from "../lib/rubrikat";
import NewsTicker from "./NewsTicker";
import NotifyToggle from "./NotifyToggle";
import FollowLinks from "./FollowLinks";
import TempulliLogo from "./TempulliLogo";

import { useEffect, useState, Fragment } from "react";
import { supabase } from "../lib/supabase";
import Link from "next/link";
import { usePathname } from "next/navigation";
import TechHeaderTools from "./TechHeaderTools";
import TrendingBar from "./TrendingBar";
import NavLive from "./NavLive";

const RED = "#D41C3D";

function Icon({
  name,
  size = 23,
}: {
  name: "feed" | "grid" | "search" | "menu" | "arrow" | "close";
  size?: number;
}) {
  const paths: Record<string, React.ReactNode> = {
    feed: (
      <>
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <path d="M8 8h8M8 12h8M8 16h5" />
      </>
    ),
    grid: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </>
    ),
    search: (
      <>
        <circle cx="10.8" cy="10.8" r="7" />
        <path d="m16 16 5 5" />
      </>
    ),
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
    arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
    close: <path d="M5 5l14 14M19 5 5 19" />,
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}



type EditorialNavProps = {
  search?: string;
  onSearchChange?: (value: string) => void;
};

function getCategoryHref(category: string): string {
  if (category === "Kryesore") return "/";
  if (category === "Kufiri sot") return "/kufiri";
  if (category === "Tech") return "/teknologji";
  const r = RUBRIKAT.find((x) => (x.short || x.name) === category);
  return r ? r.path : "/";
}
function SportLabel() {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="tp-nav-sport-dot shrink-0" aria-hidden="true" />
      Tempulli Sport
    </span>
  );
}
function LuginaLabel() {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="tp-nav-lugina-dot shrink-0" aria-hidden="true" />
      Lugina
    </span>
  );
}
const brandLabel = (c: string) => (c === "Tech" ? <TechLabel /> : c === "Sport" ? <SportLabel /> : c === "Lugina" ? <LuginaLabel /> : c);
function TechLabel() {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="tp-nav-tech-dot shrink-0" aria-hidden="true" />
      Tempulli Tech
    </span>
  );
}

export default function EditorialNav({
  search: externalSearch,
  onSearchChange,
}: EditorialNavProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // Menyja "+" (Publiko shpallje) mbyllet kur klikon/prek jashte saj, kur zgjedh nje opsion ose me Esc
  useEffect(() => {
    const closeAll = (except?: Node | null) =>
      document.querySelectorAll<HTMLDetailsElement>("details.tp-publiko[open]").forEach((d) => {
        if (!except || !d.contains(except)) d.open = false;
      });
    const onDown = (e: PointerEvent) => closeAll(e.target as Node);
    const onClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest("details.tp-publiko a")) closeAll();
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeAll(); };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    // me "histerezë" (fshihet pas 220px, rishfaqet nen 40px), qe koka te mos dridhet
    const on = () => setScrolled((was) => (was ? window.scrollY > 40 : window.scrollY > 220));
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const [searchOpen, setSearchOpen] = useState(false);
  const isLugina = (usePathname() || "").startsWith("/lugina");
  const [internalSearch, setInternalSearch] = useState("");

  const search = externalSearch ?? internalSearch;
  const setSearch = onSearchChange ?? setInternalSearch;

  // Rubrikat pa asnje lajm nuk dalin ne meny (si te portalet e medha); dalin vete kur publikohet lajmi i pare.
  const [hidden, setHidden] = useState<string[]>([]);
  useEffect(() => {
    const NAV_RUBRIKA: Record<string, string> = { Rajoni: "Rajoni", Kuriozitete: "Kuriozitete", Ekonomi: "Ekonomi", Bota: "Bota", Sport: "Sport", Tech: "Tech & Auto", "Shëndeti": "Shëndeti", Magazina: "Magazina" };
    const apply = (names: string[]) => setHidden(Object.keys(NAV_RUBRIKA).filter((k) => !names.includes(NAV_RUBRIKA[k])));
    try {
      const c = sessionStorage.getItem("tempulli-rubrikat-aktive");
      if (c) return apply(JSON.parse(c));
    } catch {}
    supabase
      .from("posts")
      .select("category")
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(500)
      .then(({ data }) => {
        if (!data) return;
        const names = [...new Set((data as { category: string | null }[]).map((p) => p.category || ""))];
        try {
          sessionStorage.setItem("tempulli-rubrikat-aktive", JSON.stringify(names));
        } catch {}
        apply(names);
      });
  }, []);

  const categories = [
    "Kryesore",
    "Kosova",
    "Lugina",
    "Diaspora",
    "Rajoni",
    "Bota",
    "Ekonomi",
    "Shëndeti",
    "Magazina",
    "Kuriozitete",
  ].filter((c) => !hidden.includes(c));
  // Tempulli Tech dhe Tempulli Sport: te ndara nga rubrikat, me piken e ngjyres se vet
  const brands = ["Tech", "Sport"].filter((c) => !hidden.includes(c));

  return (
    <header data-nosnippet className={`sticky top-0 z-40 border-b border-white/10 bg-[#0B0D0F] transition-shadow ${scrolled ? "shadow-[0_6px_20px_rgba(0,0,0,.35)]" : ""}`}>
        <div className="mx-auto flex h-[70px] max-w-[1280px] items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-1">
            <Link
              href="/"
              onClick={() => setEdition("te-gjitha")}
              className="shrink-0 whitespace-nowrap text-[22px] font-black tracking-[-0.065em] sm:text-[32px]"
            >
              <TempulliLogo size={30} />
            </Link>
            <div className="shrink-0"><EditionPicker /></div>
          </div>

          <div className="flex shrink-0 items-center gap-0.5 sm:gap-2">
            {/* KUFIRI SOT */}
            <Link
              href="/kufiri"
              className="mr-1 inline-flex h-9 items-center gap-2 rounded-full px-3 text-xs font-extrabold uppercase tracking-wide sm:mr-3 sm:px-4 sm:text-sm"
              style={{ background: "rgba(212,28,61,.14)", color: "#f04b68" }}
              aria-label="Kufiri sot – pritjet në kufi"
            >
              <span className="tp-live-dot" aria-hidden="true" style={{ width: 8, height: 8 }} />
              <span>Kufiri<span className="hidden sm:inline"> sot</span></span>
            </Link>
            <TechHeaderTools ed={isLugina ? "lugina" : "info"} />
            {/* PUBLIKO SHPALLJE */}
            <details className="tp-publiko relative mr-1 hidden lg:block">
              <summary aria-label="Publiko shpallje" title="Publiko shpallje" className="tp-nav-plus flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:border-[#D41C3D] hover:bg-[#D41C3D] [&::-webkit-details-marker]:hidden">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
              </summary>
              <div className="tp-edition-menu absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-xl shadow-2xl">
                <Link href="/pune?publiko=1" className="tp-edition-item flex items-center gap-3 px-4 py-3.5 text-[15px] font-bold">
                  <span className="text-[#f04b68]"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2.5" /><path d="M8.5 7V5.5A1.5 1.5 0 0 1 10 4h4a1.5 1.5 0 0 1 1.5 1.5V7M3 12.5h18" /></svg></span>
                  <span><span className="block">Ofertë pune</span><span className="tp-edition-desc block text-xs font-semibold opacity-55">Kërkon punëtorë? Posto falas</span></span>
                </Link>
                <Link href="/shit-bli?publiko=1" className="tp-edition-item flex items-center gap-3 px-4 py-3.5 text-[15px] font-bold">
                  <span className="text-[#f04b68]"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9.5V19a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19V9.5" /><path d="M3 9.5 4.6 4.6A1.5 1.5 0 0 1 6 3.5h12a1.5 1.5 0 0 1 1.4 1.1L21 9.5a2.5 2.5 0 0 1-4.5 1.5 2.5 2.5 0 0 1-4.5 0 2.5 2.5 0 0 1-4.5 0A2.5 2.5 0 0 1 3 9.5Z" /><path d="M9.5 20.5v-5h5v5" /></svg></span>
                  <span><span className="block">Shit–Bli</span><span className="tp-edition-desc block text-xs font-semibold opacity-55">Shit diçka me foto dhe çmim</span></span>
                </Link>
              </div>
            </details>

            <ThemeGuard />

            <SavedCount />

            <button
              type="button"
              aria-label="Kërko lajme"
              onClick={() => setSearchOpen(!searchOpen)}
              className="hidden h-9 w-9 sm:flex items-center justify-center rounded-full hover:bg-white/10 sm:h-10 sm:w-10"
            >
              <Icon name="search" />
            </button>

            <button
              type="button"
              aria-label="Hap menynë"
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/10 sm:h-10 sm:w-10"
            >
              <Icon name={menuOpen ? "close" : "menu"} />
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="mx-auto max-w-[1280px] px-4 pb-4 sm:px-6">
            <input
              type="search" onKeyDown={(event) => {
  if (event.key === "Enter" && !onSearchChange && search.trim()) {
    window.location.href =
      "/search?q=" + encodeURIComponent(search.trim()) +
      (window.location.pathname.startsWith("/lugina") ? "&ed=lugina" : (new URLSearchParams(window.location.search).get("ed") ? "&ed=" + new URLSearchParams(window.location.search).get("ed") : ""));
  }
}}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Kërko lajme..."
              autoFocus
              className="w-full rounded-lg border border-white/20 bg-[#172447] px-4 py-3 text-white outline-none placeholder:text-white/50 focus:border-[#D41C3D]"
            />
          </div>
        )}

        {menuOpen && (
          <nav
            aria-label="Menyja kryesore"
            className="tp-keep-dark absolute inset-x-0 top-full z-40 max-h-[calc(100dvh-118px)] overflow-y-auto overscroll-contain border-b border-white/10 bg-[#0B0D0F] shadow-2xl"
          >
            <form
              role="search"
              className="mx-auto max-w-[1280px] px-4 pt-5 sm:hidden"
              onSubmit={(event) => {
                event.preventDefault();
                const q = search.trim();
                if (!q) return;
                setMenuOpen(false);
                window.location.href = "/discover?search=" + encodeURIComponent(q);
              }}
            >
              <label className="flex items-center gap-3 rounded-xl border border-white/15 px-4 py-3 text-white/70 focus-within:border-[#D41C3D]">
                <Icon name="search" />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Kërko lajme…"
                  aria-label="Kërko lajme"
                  className="w-full bg-transparent text-[15px] text-white outline-none placeholder:text-white/40"
                />
              </label>
            </form>
            <div className="mx-auto max-w-[1280px] px-4 pt-5 lg:hidden">
              <ThemeSwitch label="Pamja" labelClass="mb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#f04b68]" />
            </div>
            <div className="mx-auto grid max-w-[1280px] gap-x-10 gap-y-8 px-4 py-6 sm:px-6 md:grid-cols-2 md:py-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1.5fr)_minmax(0,1fr)]">
              {/* KATEGORITË + EDICIONI */}
              <section>
                <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#f04b68]">Kategoritë</p>
                <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                  {[...categories, ...brands].map((category) => (
                    <Link
                      key={category}
                      href={getCategoryHref(category)}
                      onClick={() => {
                        setMenuOpen(false);
                        if (category === "Kryesore") setEdition("te-gjitha");
                      }}
                      className="group flex min-w-0 items-center justify-between gap-1 rounded-lg border border-white/10 px-2.5 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-white/10 sm:px-4 sm:py-3 sm:text-[15px]"
                    >
                      {brandLabel(category)}
                      <span className="hidden text-white/30 transition-transform group-hover:translate-x-0.5 sm:inline">
                        <Icon name="arrow" size={16} />
                      </span>
                    </Link>
                  ))}
                </div>
                <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#f04b68] mt-7">Edicioni i ballinës</p>
                <EditionButtons onPick={() => setMenuOpen(false)} />
              </section>

              {/* SHËRBIMET + TEMPULLI TECH */}
              <section className="grid grid-cols-2 content-start gap-x-3 gap-y-6 sm:gap-6">
                <div>
                  <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#f04b68]">Shërbime</p>
                  <div className="flex flex-col gap-0.5">
                  {[
                    { href: "/pune", title: "Punë", sub: "Shpallje pune" },
                    { href: "/shit-bli", title: "Shit–Bli", sub: "Blej dhe shit falas" },
                    { href: "/evente", title: "Eventet", sub: "Çka ndodh në Kosovë" },
                    { href: "/autosallone", title: "Autosallonet", sub: "Veturat e autosalloneve" },
                    { href: "/paga", title: "Paga neto", sub: "Llogarit pagën neto" },
                    { href: "/rruga", title: "Sa kushton rruga", sub: "Për mërgimtarët" },
                  ].map((item) => (
                    <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)} className="rounded-lg px-1.5 py-2 transition-colors hover:bg-white/10 sm:px-3">
                      <span className="block text-[14px] font-semibold leading-tight text-white sm:text-[15px]">{item.title}</span>
                      <span className="mt-0.5 block text-[11px] leading-tight text-white/50 sm:text-xs">{item.sub}</span>
                    </Link>
                  ))}
                  </div>
                </div>
                <div>
                  <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#3cff8f]">Tempulli Tech</p>
                  <div className="flex flex-col gap-0.5">
                  {[
                    { href: "/teknologji", title: "Lajme tech", sub: "AI, telefona, lojëra" },
                    { href: "/teknologji/telefona", title: "Telefonat", sub: "Specifikat dhe krahasimi" },
                    { href: "/teknologji/kompjutera", title: "Kompjutera & laptopë", sub: "Krahaso, ndërto PC" },
                    { href: "/teknologji/shop", title: "Tech Shop", sub: "Telefona, aksesorë" },
                    { href: "/teknologji/partneret", title: "Servise & dyqane", sub: "Ku ta rregulloj telefonin" },
                  ].map((item) => (
                    <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)} className="rounded-lg px-1.5 py-2 transition-colors hover:bg-white/10 sm:px-3">
                      <span className="block text-[14px] font-semibold leading-tight text-white sm:text-[15px]">{item.title}</span>
                      <span className="mt-0.5 block text-[11px] leading-tight text-white/50 sm:text-xs">{item.sub}</span>
                    </Link>
                  ))}
                  </div>
                </div>
                <div>
                  <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#60a5fa]">Tempulli Sport</p>
                  <div className="flex flex-col gap-0.5">
                  {[
                    { href: "/sport", title: "Lajme sportive", sub: "Futboll, basketboll, F1" },
                    { href: "/sport#rezultatet", title: "Rezultatet & tabelat", sub: "Ligat kryesore evropiane" },
                    { href: "/sport/tema/kombetarja", title: "Kombëtarja", sub: "Kosova dhe Shqipëria" },
                    { href: "/sport/tema/shqiptaret-ne-bote", title: "Shqiptarët në botë", sub: "Lojtarët tanë jashtë" },
                  ].map((item) => (
                    <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)} className="rounded-lg px-1.5 py-2 transition-colors hover:bg-white/10 sm:px-3">
                      <span className="block text-[14px] font-semibold leading-tight text-white sm:text-[15px]">{item.title}</span>
                      <span className="mt-0.5 block text-[11px] leading-tight text-white/50 sm:text-xs">{item.sub}</span>
                    </Link>
                  ))}
                  </div>
                </div>
              </section>

              {/* LEXO + PAMJA */}
              <section className="grid content-start gap-7 md:col-span-2 md:grid-cols-2 lg:col-span-1 lg:grid-cols-1">
                <TechHeaderTools ed={isLugina ? "lugina" : "info"} menu onPick={() => setMenuOpen(false)} />
                <ServicesLive onPick={() => setMenuOpen(false)} />
                <ThemeSwitch className="hidden lg:block" label="Pamja" labelClass="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#f04b68]" />
                <div>
                <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#f04b68]">Lexo</p>
                <div className="flex flex-col gap-1">
                  <Link href="/discover" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-white/10">
                    <Icon name="feed" size={18} /> Feed – lajm pas lajmi
                  </Link>
                  <Link href="/discover?view=grid" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-white/10">
                    <Icon name="grid" size={18} /> Pamje Grid
                  </Link>
                  <Link href="/te-ruajturat" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-white/10">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M6 3h12v18l-6-4-6 4V3Z" />
                    </svg>
                    Lajmet e ruajtura
                  </Link>
                  <NotifyToggle />
                </div>
                </div>
              </section>
            </div>

            <div className="mx-auto max-w-[1280px] px-4 pb-6 sm:px-6">
              <FollowLinks compact />
            </div>

            {/* FUNDI I MENYSË */}
            <div className="border-t border-white/10">
              <div className="mx-auto flex max-w-[1280px] flex-col-reverse gap-4 px-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-6 sm:pb-4">
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-white/50">
                  <Link href="/rreth-nesh" onClick={() => setMenuOpen(false)} className="hover:text-white">Rreth nesh</Link>
                  <Link href="/rreth-nesh#kontakt" onClick={() => setMenuOpen(false)} className="hover:text-white">Kontakti</Link>
                  <Link href="/politika-editoriale" onClick={() => setMenuOpen(false)} className="hover:text-white">Politika editoriale</Link>
                </div>
                <Link
                  href="/reklamo"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#D41C3D] px-4 py-3 text-sm font-bold text-white sm:w-auto sm:rounded-lg sm:py-2.5"
                >
                  Reklamo në Tempulli <Icon name="arrow" size={16} />
                </Link>
              </div>
            </div>
          </nav>
        )}

        <nav className="mx-auto flex max-w-[1280px] gap-7 overflow-x-auto whitespace-nowrap px-4 pb-3 pt-2 text-sm font-semibold text-[#c7d3e9] [scrollbar-width:none] sm:px-6">
          {categories.map((category, i) => (
            <Fragment key={category}>
              <Link
                href={getCategoryHref(category)}
                onClick={() => category === "Kryesore" && setEdition("te-gjitha")}
                className={`shrink-0 hover:text-white ${category === "Kryesore" ? "text-white" : ""}`}
              >
                {category === "Lugina" ? <LuginaLabel /> : category}
              </Link>
              {/* Ne telefon: Tempulli Tech dhe Sport dalin menjehere pas "Kryesore", qe te shihen pa rreshqitur */}
              {i === 0 && brands.length > 0 && (
                <>
                  {brands.map((b) => (
                    <Link key={`m-${b}`} href={getCategoryHref(b)} className="shrink-0 hover:text-white lg:hidden">
                      {brandLabel(b)}
                    </Link>
                  ))}
                  <span className="shrink-0 self-center text-white/20 lg:hidden" aria-hidden="true">|</span>
                </>
              )}
            </Fragment>
          ))}
          {/* Ne kompjuter: te ndara ne fund te rubrikave */}
          {brands.length > 0 && <span className="hidden shrink-0 self-center text-white/20 lg:inline" aria-hidden="true">|</span>}
          {brands.map((b) => (
            <Link key={b} href={getCategoryHref(b)} className="hidden shrink-0 hover:text-white lg:inline">
              {brandLabel(b)}
            </Link>
          ))}
          {/* Video dhe Live (si Euronews): Live del vetem kur ka LIVE aktiv */}
          <span className="shrink-0 self-center text-white/20" aria-hidden="true">|</span>
          <Link href="/video" className="inline-flex shrink-0 items-center gap-1.5 hover:text-white">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="shrink-0"><path d="M17.77 10.32l-1.2-.5L18 9.06a3.74 3.74 0 0 0-3.5-6.62L6 6.94a3.74 3.74 0 0 0 .23 6.74l1.2.49L6 14.93a3.75 3.75 0 0 0 3.5 6.63l8.5-4.5a3.74 3.74 0 0 0-.23-6.74zM10 14.65v-5.3L15 12l-5 2.65z" /></svg>
            Video
          </Link>
          <Link href="/programet" className="shrink-0 hover:text-white">Programet</Link>
          <NavLive />
          {/* Pune, Shit-Bli dhe Eventet jane te menyja (hamburger) dhe te "Publiko shpallje" */}
        </nav>

        {/* Kur lexuesi zbret poshte, koka mbetet lart, por pa rreshtat shtese */}
        <div className={scrolled ? "hidden" : ""}>
          <EditionPlaces />
          <TrendingBar
            settingKey={isLugina ? "lugina_trending" : "info_trending"}
            ed={isLugina ? "lugina" : ""}
            label="TREND"
            color={isLugina ? "#EA580C" : "#D41C3D"}
            ink="#fff"
            fallback={[]}
            dark
            auto
          />
          <NewsTicker />
        </div>
      </header>
  );
}