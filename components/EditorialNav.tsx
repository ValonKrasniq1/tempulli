"use client";
import ThemeToggle from "./ThemeToggle";
import NewsTicker from "./NewsTicker";
import NotifyToggle from "./NotifyToggle";
import FollowLinks from "./FollowLinks";
import TempulliLogo from "./TempulliLogo";

import { useState } from "react";
import Link from "next/link";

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
  switch (category) {
    case "Kryesore":
      return "/";
    case "Kosova":
      return "/kosove";
    case "Bota":
      return "/category/bota";
    case "Sport":
      return "/sport";
    case "Teknologji":
      return "/category/teknologji";
    case "Magazina":
      return "/category/magazina";
    case "Shëndeti":
      return "/category/shendeti";
    default:
      return "/";
  }
}
export default function EditorialNav({
  search: externalSearch,
  onSearchChange,
}: EditorialNavProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [internalSearch, setInternalSearch] = useState("");

  const search = externalSearch ?? internalSearch;
  const setSearch = onSearchChange ?? setInternalSearch;

  const categories = [
    "Kryesore",
    "Kosova",
    "Bota",
    "Sport",
    "Teknologji",
    "Magazina",
    "Shëndeti",
  ];

  return (
    <header className="relative z-30 border-b border-white/10 bg-[#0B0D0F]">
        <div className="mx-auto flex h-[70px] max-w-[1280px] items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            href="/"
            className="min-w-0 whitespace-nowrap text-[22px] font-black tracking-[-0.065em] sm:text-[32px]"
          >
            <TempulliLogo size={30} />
          </Link>

          <div className="flex shrink-0 items-center gap-0.5 sm:gap-2">
            {/* TEMPULLI-JOBS-MARKETPLACE */}
<div className="hidden lg:flex items-center gap-7 mr-8">
  <Link
    href="/pune"
    className="inline-flex items-center gap-2 text-sm font-semibold text-white transition-colors hover:text-[#D41C3D]"
  >
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="7" width="18" height="14" rx="2" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18" />
    </svg>
    Punë
  </Link>

  <Link
    href="/shit-bli"
    className="inline-flex items-center gap-2 text-sm font-semibold text-white transition-colors hover:text-[#D41C3D]"
  >
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 8h14l-1 13H6L5 8Z" />
      <path d="M9 9V6a3 3 0 0 1 6 0v3" />
    </svg>
    Shit–Bli
  </Link>
</div>
<Link
              href="/discover"
              aria-label="Hap Feed"
              title="Feed"
              className="hidden h-10 w-10 sm:flex items-center justify-center rounded-full hover:bg-white/10"
            >
              <Icon name="feed" />
            </Link>

            <Link
              href="/discover?view=grid"
              aria-label="Hap Pamje Grid"
              title="Pamje Grid"
              className="hidden h-10 w-10 sm:flex items-center justify-center rounded-full hover:bg-white/10"
            >
              <Icon name="grid" />
            </Link>

            <ThemeToggle />

            <button
              type="button"
              aria-label="Kërko lajme"
              onClick={() => setSearchOpen(!searchOpen)}
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/10 sm:h-10 sm:w-10"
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
      "/discover?search=" + encodeURIComponent(search.trim());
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
            className="absolute inset-x-0 top-full z-40 max-h-[calc(100dvh-70px)] overflow-y-auto border-b border-white/10 bg-[#0B0D0F] shadow-2xl"
          >
            <div className="mx-auto grid max-w-[1280px] gap-8 px-4 py-6 sm:px-6 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)] md:py-8">
              {/* KATEGORITË */}
              <section>
                <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#f04b68]">
                  Kategoritë
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {categories.map((category) => (
                    <Link
                      key={category}
                      href={getCategoryHref(category)}
                      onClick={() => setMenuOpen(false)}
                      className="group flex items-center justify-between rounded-lg border border-white/10 px-4 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-white/10"
                    >
                      {category}
                      <span className="text-white/30 transition-transform group-hover:translate-x-0.5">
                        <Icon name="arrow" size={16} />
                      </span>
                    </Link>
                  ))}
                </div>
              </section>

              {/* SHËRBIMET */}
              <section>
                <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#f04b68]">
                  Shërbime
                </p>
                <div className="flex flex-col gap-1">
                  {[
                    { href: "/pune", title: "Punë", sub: "Shpallje pune në Kosovë" },
                    { href: "/shit-bli", title: "Shit–Bli", sub: "Blej dhe shit falas" },
                    { href: "/teknologji", title: "TEMPULLI Tech", sub: "Lajme teknologjie" },
                  ].map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className="rounded-lg px-3 py-2.5 transition-colors hover:bg-white/10"
                    >
                      <span className="block text-[15px] font-semibold text-white">{item.title}</span>
                      <span className="block text-xs text-white/50">{item.sub}</span>
                    </Link>
                  ))}
                </div>
              </section>

              {/* LEXO */}
              <section>
                <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#f04b68]">
                  Lexo
                </p>
                <div className="flex flex-col gap-1">
                  <Link href="/discover" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-white/10">
                    <Icon name="feed" size={18} /> Feed – lajm pas lajmi
                  </Link>
                  <Link href="/discover?view=grid" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-white/10">
                    <Icon name="grid" size={18} /> Pamje Grid
                  </Link>
                  <Link href="/discover?saved=1" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-white/10">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M6 3h12v18l-6-4-6 4V3Z" />
                    </svg>
                    Lajmet e ruajtura
                  </Link>
                  <NotifyToggle />
                </div>
              </section>
            </div>

            <div className="mx-auto max-w-[1280px] px-4 pb-6 sm:px-6">
              <FollowLinks compact />
            </div>

            {/* FUNDI I MENYSË */}
            <div className="border-t border-white/10">
              <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-white/50">
                  <Link href="/rreth-nesh" onClick={() => setMenuOpen(false)} className="hover:text-white">Rreth nesh</Link>
                  <Link href="/rreth-nesh#kontakt" onClick={() => setMenuOpen(false)} className="hover:text-white">Kontakti</Link>
                  <Link href="/politika-editoriale" onClick={() => setMenuOpen(false)} className="hover:text-white">Politika editoriale</Link>
                </div>
                <Link
                  href="/reklamo"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#D41C3D] px-4 py-2.5 text-sm font-bold text-white"
                >
                  Reklamo në Tempulli <Icon name="arrow" size={16} />
                </Link>
              </div>
            </div>
          </nav>
        )}

        <nav className="mx-auto flex max-w-[1280px] gap-7 overflow-x-auto whitespace-nowrap px-4 pb-3 pt-2 text-sm font-semibold text-[#c7d3e9] [scrollbar-width:none] sm:px-6">
          {categories.map((category) => (
            <Link
              key={category}
              href={getCategoryHref(category)}
              className={`hover:text-white ${category === "Kryesore" ? "text-white" : ""}`}
            >
              {category}
            </Link>
          ))}
        </nav>

        <NewsTicker />
      </header>
  );
}