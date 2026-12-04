"use client";
import TempulliLogo from "./TempulliLogo";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";
import VideoStories from "./VideoStories";
import EditorialNav from "./EditorialNav";
import AdSlot from "./AdSlot";
import SkyscraperAds from "./SkyscraperAds";
import WeatherWidget from "./WeatherWidget";
import NotifyBox from "./NotifyBox";

export type Article = {
  id: number;
  title: string;
  slug: string;
  category: string | null;
  subcategory: string | null;
  image_url: string | null;
  lead: string | null;
  created_at: string | null;
};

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

function ArticleImage({
  article,
  className = "",
}: {
  article: Article;
  className?: string;
}) {
  return article.image_url ? (
    <img
      src={article.image_url}
      alt={article.title}
      loading="lazy"
      className={`h-full w-full object-cover ${className}`}
    />
  ) : (
    <div className={`flex h-full w-full items-center justify-center bg-[#17284b] text-xl font-black text-white/30 ${className}`}>
      TEMPULLI
    </div>
  );
}

function NewsCard({
  article,
  featured = false,
}: {
  article: Article;
  featured?: boolean;
}) {
  return (
    <Link
      href={`/article/${article.slug}`}
      className="group block min-w-0"
    >
      <div className={`overflow-hidden bg-[#17284b] ${featured ? "aspect-[4/3] sm:aspect-[16/9]" : "aspect-[16/10]"}`}>
        <ArticleImage
          article={article}
          className="transition-transform duration-500 group-hover:scale-[1.035]"
        />
      </div>

      <div className="pt-3">
        <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#f25b76]">
          {article.category || article.subcategory || "Lajme"}
        </p>

        <h3 className={`${featured ? "text-[26px] leading-[1.16] sm:text-4xl" : "text-xl leading-snug"} font-extrabold tracking-tight text-white group-hover:text-[#ff647e]`}>
          {article.title}
        </h3>

        {article.lead && (
          <p className={`mt-3 line-clamp-3 leading-relaxed text-[#b7c3dc] ${featured ? "text-base sm:text-lg" : "text-sm"}`}>
            {article.lead}
          </p>
        )}
      </div>
    </Link>
  );
}

export default function EditorialHome({
  initialArticles,
}: {
  /** Lajmet e ngarkuara ne server – Google i sheh menjehere ne HTML. */
  initialArticles?: Article[];
} = {}) {
  const [articles, setArticles] = useState<Article[]>(initialArticles ?? []);
  const [loading, setLoading] = useState(!initialArticles?.length);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      const { data, error } = await supabase
        .from("posts")
        .select("id,title,slug,category,subcategory,image_url,lead,created_at")
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(80);

      if (!active) return;

      if (!error && data) {
        setArticles(data as Article[]);
      }

      setLoading(false);
    }

    load();

    return () => {
      active = false;
    };
  }, []);

  const categories = ["Kryesore", "Kosova", "Shqipëria", "Bota", "Sport", "Teknologji"];

  const filtered = articles.filter((article) => {
    if (!search.trim()) return true;
    const value = `${article.title} ${article.lead || ""}`.toLowerCase();
    return value.includes(search.toLowerCase().trim());
  });

  const main = filtered[0];
  const secondary = filtered.slice(1, 5);
  const latest = filtered.slice(5, 13);
  const more = filtered.slice(13, 25);

  return (
    <div className="min-h-screen bg-[#0B0D0F] text-white">
      <EditorialNav search={search} onSearchChange={setSearch} />
      <SkyscraperAds />

      <main>
        {/* REKLAMA: Billboard (lart, poshte menyse) */}
        <div className="mx-auto max-w-[1280px] px-4 pb-6 pt-6 sm:px-6 lg:pb-8 empty:hidden">
          <AdSlot position="billboard" autoHeight label="HAPËSIRË REKLAMUESE" />
        </div>

        {loading ? (
          <div className="flex min-h-[60vh] items-center justify-center text-white/60">
            Duke ngarkuar lajmet...
          </div>
        ) : !main ? (
          <div className="mx-auto max-w-[1280px] px-4 py-24 text-center text-white/60">
            Nuk u gjetën lajme.
          </div>
        ) : (
          <>
            <section className="mx-auto max-w-[1280px] px-4 pb-12 pt-5 sm:px-6 lg:pt-9">
              <div className="grid gap-9 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
                <NewsCard article={main} featured />

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-1">
                  {secondary.map((article) => (
                    <Link
                      key={article.id}
                      href={`/article/${article.slug}`}
                      className="group flex min-w-0 gap-4 border-b border-white/10 pb-5"
                    >
                      <div className="h-24 w-32 shrink-0 overflow-hidden bg-[#17284b] sm:h-28 sm:w-36">
                        <ArticleImage article={article} />
                      </div>
                      <div className="min-w-0">
                        <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[#f25b76]">
                          {article.category || "Lajme"}
                        </p>
                        <h3 className="line-clamp-3 text-base font-bold leading-snug group-hover:text-[#ff647e]">
                          {article.title}
                        </h3>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </section>

            {/* MOTI (me sponsor) + REKLAMA Hero inline */}
            <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-4 pb-12 pt-10 sm:px-6 lg:flex-row lg:items-stretch lg:pt-12">
              <div className="w-full shrink-0 lg:h-[150px] lg:w-[380px]">
                <WeatherWidget />
              </div>
              <div className="min-w-0 flex-1 lg:h-[150px] empty:hidden">
                <AdSlot position="hero" fill labelInside />
              </div>
            </div>

            <section className="border-y border-white/10 bg-[#0d1936] py-12">
              <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
                <div className="mb-7 flex items-center justify-between gap-3">
                  <h2 className="text-2xl font-bold tracking-tight text-[#f04b68] sm:text-3xl">
                    Lajmet e fundit
                  </h2>
                  <Link href="/lajmet" className="flex items-center gap-2 text-sm font-semibold text-white/80 transition-colors hover:text-[#f04b68]">
                    Shiko të gjitha <Icon name="arrow" size={18} />
                  </Link>
                </div>

                <div className="grid gap-9 sm:grid-cols-2 lg:grid-cols-4">
                  {latest.map((article) => (
                    <NewsCard key={article.id} article={article} />
                  ))}
                </div>
              </div>
            </section>

            {/* NJOFTIMET */}
            <div className="mx-auto max-w-[1280px] px-4 pt-12 sm:px-6 empty:hidden">
              <NotifyBox />
            </div>

            {/* REKLAMA: pas "Lajmet e fundit" */}
            <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 empty:hidden">
              <AdSlot position="latest-news" autoHeight />
            </div>

            <section className="border-t border-white/10 bg-[#0B0D0F] py-12">
              <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
                <h2 className="mb-7 text-2xl font-bold text-[#f04b68] sm:text-3xl">
                  Video të shkurtra
                </h2>
                <VideoStories />
              </div>
            </section>
            <section className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6">
              <h2 className="mb-7 text-2xl font-bold text-[#f04b68] sm:text-3xl">
                Kronika &amp; Analiza
              </h2>

              <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
                {more.map((article) => (
                  <NewsCard key={article.id} article={article} />
                ))}
              </div>
            </section>

            <section className="border-t border-white/10 bg-[#101e3d] py-12">
              <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
                <h2 className="mb-5 text-2xl font-bold text-[#f04b68] sm:text-3xl">
                  Lexo lajmet sipas mënyrës tënde
                </h2>
                <p className="mb-6 max-w-2xl text-[#b9c6df]">
                  Zgjidh pamjen Feed për lajme një nga një, ose Pamje Grid për të eksploruar më shumë lajme njëkohësisht.
                </p>
                <div className="flex flex-wrap gap-3">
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
<Link href="/discover" className="inline-flex items-center gap-3 rounded-lg bg-[#D41C3D] px-6 py-4 font-bold">
                    <Icon name="feed" /> Hap Feed
                  </Link>
                  <Link href="/discover?view=grid" className="inline-flex items-center gap-3 rounded-lg border border-white/20 px-6 py-4 font-bold">
                    <Icon name="grid" /> Pamje Grid
                  </Link>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      {/* REKLAMA: Footer + Sticky mobile */}
      <div className="mx-auto w-full max-w-[1280px] px-4 py-10 sm:px-6 empty:hidden">
        <AdSlot position="footer" autoHeight />
      </div>
      <AdSlot position="sticky-mobile" height="70px" fixedHeight label="REKLAMË" />

      <footer className="border-t border-white/10 bg-[#202124]">
        <div className="mx-auto grid max-w-[1280px] gap-9 px-4 py-12 sm:grid-cols-3 sm:px-6">
          <div>
            <p className="mb-4 text-2xl font-black tracking-tight">
              <TempulliLogo size={32} />
            </p>
            <p className="text-sm leading-relaxed text-[#aebbd3]">
              Lajme, zhvillime dhe histori nga Kosova dhe bota.
            </p>
          </div>

          <div className="flex flex-col gap-3 text-sm text-[#d5dff0]">
            <h3 className="mb-1 font-bold text-white">Navigimi</h3>
            <Link href="/">Kryesore</Link>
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
<Link href="/discover">Feed</Link>
            <Link href="/discover?view=grid">Pamje Grid</Link>
            <Link href="/teknologji">TEMPULLI Tech</Link>
          </div>

          <div className="flex flex-col gap-3 text-sm text-[#d5dff0]">
            <h3 className="mb-1 font-bold text-white">TEMPULLI</h3>
            <Link href="/rreth-nesh">Rreth nesh</Link>
            <Link href="/rreth-nesh#kontakt">Kontakti</Link>
            <Link href="/politika-editoriale">Politika editoriale</Link>
            <Link href="/reklamo">Reklamo</Link>
            <Link href="/app">📲 Shkarko aplikacionin</Link>
            <Link href="/discover?saved=1">Lajmet e ruajtura</Link>
            <a href="https://tempulli.info">tempulli.info</a>
          </div>
        </div>

        <div className="border-t border-white/10 px-4 py-5 text-center text-xs text-[#899ab8]">
          © {new Date().getFullYear()} TEMPULLI. Të gjitha të drejtat e rezervuara.
        </div>
      </footer>
    </div>
  );
}