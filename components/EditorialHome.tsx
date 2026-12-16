"use client";
import { buildHome } from "../lib/homeLayout";
import ListingsStrip from "./ListingsStrip";
import TechHomeBlock from "./TechHomeBlock";
import PlusStrip from "./PlusStrip";
import EventsStrip from "./EventsStrip";
import TempulliLogo from "./TempulliLogo";
import Footer from "./Footer";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";
import VideoStories from "./VideoStories";
import PromoTiles from "./PromoTiles";
import EditorialNav from "./EditorialNav";
import AdSlot from "./AdSlot";
import SkyscraperAds from "./SkyscraperAds";
import WeatherWidget from "./WeatherWidget";
import NotifyBox from "./NotifyBox";
import PollBox from "./PollBox";
import ServicesLive from "./ServicesLive";
import HomeBlock from "./HomeBlock";
import FollowCircles from "./FollowCircles";
import NaftaMini from "./NaftaMini";
import NewSinceVisit from "./NewSinceVisit";
import KufiriMini from "./KufiriMini";
import { editionOf, setEdition, useEdition } from "../lib/edition";
import { rubrikaPath } from "../lib/rubrikat";

export type Article = {
  id: number;
  title: string;
  slug: string;
  category: string | null;
  subcategory: string | null;
  image_url: string | null;
  lead: string | null;
  created_at: string | null;
  is_featured?: boolean | null;
  is_sidebar?: boolean | null;
  updated_at?: string | null;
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
      href={`/${article.slug}`}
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
  mostRead = [],
}: {
  /** Lajmet e ngarkuara ne server – Google i sheh menjehere ne HTML. */
  initialArticles?: Article[];
  /** Me te lexuarat ne 24 oret e fundit (nga serveri). */
  mostRead?: (Article & { views: number })[];
} = {}) {
  const [articles, setArticles] = useState<Article[]>(initialArticles ?? []);
  const [loading, setLoading] = useState(!initialArticles?.length);
  const [search, setSearch] = useState("");
  const [editionKey] = useEdition();
  const edition = editionOf(editionKey);

  useEffect(() => {
    let active = true;

    async function load() {
      const { data, error } = await supabase
        .from("posts")
        .select("id,title,slug,category,subcategory,image_url,lead,created_at,updated_at,is_featured,is_sidebar")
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

  /* Renditja e ballines:
     - Lajmi kryesor: ai qe e ke shenuar "lajm kryesor" ne admin, per 12 ore.
       Pastaj (ose pa asnje te shenuar) del lajmi me i ri me foto.
     - Djathtas (4): fillimisht ata qe i ke shenuar "anen e djathte", pastaj lajmet me te reja.
     - Lajmet e fundit: te gjitha te tjerat, nga me i riu.
     Kur kerkohet dicka, lista del thjesht sipas dates. */
  const searching = search.trim().length > 0;
  // lajmet e edicionit te zgjedhur dalin te parat (djathtas dhe te "Lajmet e fundit")
  const lower = (a: Article) => `${a.category || ""} ${a.subcategory || ""}`.toLowerCase();
  const isLugina = (a: Article) => /lugin|preshev|bujano|medveg/.test(`${lower(a)} ${a.title} ${a.lead || ""}`.toLowerCase());
  const chosenAll = edition.key === "te-gjitha";
  const edMatch = (a: Article) =>
    edition.key === "lugina"
      ? isLugina(a)
      : edition.key === "diaspora"
        ? /diaspor|mërgim|mergim/.test(`${lower(a)} ${a.title} ${a.lead || ""}`.toLowerCase())
        : edition.key === "kosove"
          ? /kosov/.test(lower(a))
          : true;
  // Te gjitha: e gjithe ballina. Edicion i zgjedhur: lart dalin VETEM lajmet e atij edicioni.
  // Nese edicioni s'ka ende asnje lajm, ballina nuk mbetet bosh: dalin te gjitha lajmet
  // (me moti, reklamat dhe gjithcka tjeter) dhe lart shkruhet qe edicioni s'ka ende lajme.
  const edPool = chosenAll ? filtered : filtered.filter(edMatch);
  const emptyEdition = !chosenAll && !searching && edPool.length === 0;
  const isAll = chosenAll || emptyEdition;
  const pool = isAll ? filtered : edPool;
  const home = buildHome(pool, isAll ? isLugina : () => false);
  const main = searching ? filtered[0] : home.main;
  const secondary = searching ? filtered.slice(1, 5) : home.secondary;
  const others = searching ? filtered.slice(5) : home.others;
  const latest = others.slice(0, 8);
  const more = others.slice(8, mostRead.length ? 18 : 20);

  /* Blloqet sipas rubrikave (poshte faqes). Merren nga lajmet qe nuk jane lart ne ballinë. */
  const text = (a: Article) => `${a.category || ""} ${a.subcategory || ""}`.toLowerCase();
  const BLOCKS: { name: string; href: string; color: string; match: (a: Article) => boolean }[] = [
    // Renditja: Kosova, Lugina, Diaspora, Tech, Sport, Magazina
    { name: "Kosova", href: "/kosove", color: "#D41C3D", match: (a) => /kosov/.test(text(a)) },
    { name: "Lugina e Preshevës", href: "/lugina", color: "#EA580C", match: (a) => /lugin|preshev|bujano|medveg/.test(`${text(a)} ${a.title} ${a.lead || ""}`.toLowerCase()) },
    { name: "Diaspora", href: "/diaspora", color: "#06b6d4", match: (a) => /diaspor|mërgimtar|mergimtar/.test(`${text(a)} ${a.title} ${a.lead || ""}`.toLowerCase()) },
    { name: "Tempulli Tech", href: "/teknologji", color: "#22a35a", match: (a) => /tech|teknolog|auto/.test(text(a)) },
    { name: "Tempulli Sport", href: "/sport", color: "#3b82f6", match: (a) => /sport|futboll|basketboll/.test(text(a)) },
    { name: "Magazina", href: "/magazina", color: "#a855f7", match: (a) => /magazin/.test(text(a)) && !/shëndet/.test(text(a)) },
  ];
  /* Lugina e Preshevës: gjithmone poshte lajmit kryesor (3 lajmet me te fundit). */
  // Blloku poshte lajmit kryesor: rubrika e edicionit (Kosova / Lugina / Diaspora)
  const lugina = searching || !isAll ? [] : home.editionBlock;
  // Blloku poshte lajmit kryesor del vetem te "Te gjitha" (Lugina e Preshevës)
  const edHref = "/lugina";
  const edLabel = "Lugina e Preshevës";

  // Ne nje edicion (Kosovë / Lugina / Diaspora) dalin vetem lajmet e tij, pa blloqet e rubrikave te tjera
  const blocks = searching || !isAll
    ? []
    : BLOCKS.map((b) => {
        // lajmet me te fundit te rubrikes (articles vjen nga me i riu); pa lajmin kryesor
        const items = articles.filter((a) => b.match(a) && a.id !== main?.id).slice(0, 4);
        return { ...b, items };
      }).filter((b) => b.items.length > 0);

  return (
    <div className="min-h-screen bg-[#0B0D0F] text-white">
      <EditorialNav search={search} onSearchChange={setSearch} />
      <SkyscraperAds />

      <main>
        {/* REKLAMA: Billboard (lart, poshte menyse) */}
        <div className="mx-auto max-w-[1280px] px-4 pb-6 pt-6 sm:px-6 lg:pb-8 empty:hidden">
          <AdSlot position="billboard" autoHeight label="HAPËSIRË REKLAMUESE" fallback={<PromoTiles when="fallback" />} />
          <div className="mt-4 empty:hidden"><PromoTiles when="always" /></div>
        </div>

        {loading ? (
          <div className="flex min-h-[60vh] items-center justify-center text-white/60">
            Duke ngarkuar lajmet...
          </div>
        ) : !main ? (
          <div className="mx-auto max-w-[1280px] px-4 py-24 text-center text-white/60">
            {isAll || searching ? (
              "Nuk u gjetën lajme."
            ) : (
              <>
                <p>Ende s&apos;ka lajme për edicionin {edition.label}.</p>
                <button type="button" onClick={() => setEdition("te-gjitha")} className="mt-5 rounded-xl bg-[#D41C3D] px-5 py-3 font-bold text-white">
                  Shiko të gjitha lajmet
                </button>
              </>
            )}
          </div>
        ) : (
          <>
            {emptyEdition && (
              <div className="mx-auto max-w-[1280px] px-4 pt-5 sm:px-6">
                <div className="tp-box flex flex-wrap items-center justify-between gap-3 rounded-xl px-5 py-4 text-sm">
                  <p className="tp-box-text">
                    Ende s&apos;ka lajme për edicionin <b>{edition.label}</b>. Po shfaqen të gjitha lajmet.
                  </p>
                  <div className="flex gap-2">
                    {edition.key === "diaspora" && (
                      <Link href="/kufiri" className="rounded-lg bg-[#D41C3D] px-4 py-2 font-bold text-white">● Kufiri sot</Link>
                    )}
                    <button type="button" onClick={() => setEdition("te-gjitha")} className="tp-box-btn2 rounded-lg px-4 py-2 font-bold">Të gjitha</button>
                  </div>
                </div>
              </div>
            )}
            <section className="mx-auto max-w-[1280px] px-4 pb-12 pt-5 sm:px-6 lg:pt-9">
              <div className="grid gap-9 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
                <div className="min-w-0">
                  <NewsCard article={main} featured />

                  {lugina.length > 0 && (
                    <div className="mt-10">
                      {/* Lugina me ngjyren e vet (portokalli), si ne meny dhe te blloqet poshte */}
                      <div className="mb-4 flex items-center justify-between gap-3 border-b-2 border-[#EA580C] pb-2.5">
                        <h2 className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight">
                          <span className="h-3 w-3 shrink-0 rounded-sm bg-[#EA580C]" aria-hidden="true" />
                          <Link href={edHref} className="hover:text-[#fb923c]">{edLabel}</Link>
                        </h2>
                        <Link href={edHref} className="shrink-0 text-sm font-semibold text-white/70 hover:text-[#fb923c]">
                          Më shumë →
                        </Link>
                      </div>
                      <div className="grid gap-6 sm:grid-cols-3">
                        {lugina.map((a) => (
                          <Link key={a.id} href={`/${a.slug}`} className="group block min-w-0">
                            <div className="aspect-[16/10] overflow-hidden rounded-md bg-[#17284b]">
                              <ArticleImage article={a} className="transition-transform duration-500 group-hover:scale-[1.04]" />
                            </div>
                            <h3 className="mt-2.5 line-clamp-3 text-[15px] font-bold leading-snug group-hover:text-[#ff647e]">{a.title}</h3>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                  {isAll && !searching && <KufiriMini />}
                  {isAll && !searching && <NaftaMini />}
                </div>

                <div className="grid grid-cols-1 content-start gap-6 sm:grid-cols-2 lg:grid-cols-1">
                  {secondary.map((article) => (
                    <Link
                      key={article.id}
                      href={`/${article.slug}`}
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
                  <PollBox
                    className="sm:col-span-2 lg:col-span-1"
                    fallback={
                      <div className="tp-today sm:col-span-2 lg:col-span-1">
                        <ServicesLive title="Sot në Tempulli" />
                      </div>
                    }
                  />
                  {/* Reklama anash (300x250) + Instagram – mbushin kolonen djathtas */}
                  <div className="grid gap-5 sm:col-span-2 lg:sticky lg:top-24 lg:col-span-1">
                    <div className="hidden lg:block empty:hidden">
                      <AdSlot position="sidebar" height="250px" />
                    </div>
                    <FollowCircles />
                  </div>
                </div>
              </div>
            </section>

            {/* MOTI (me sponsor) + REKLAMA Hero inline */}
            <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-4 pb-12 pt-0 sm:px-6 sm:pt-10 lg:flex-row lg:items-stretch lg:pt-12">
              <div id="moti" className="w-full shrink-0 scroll-mt-28 lg:h-[150px] lg:w-[380px]">
                <WeatherWidget />
              </div>
              <div className="min-w-0 flex-1 lg:h-[150px] empty:hidden">
                <AdSlot position="hero" fill labelInside />
              </div>
            </div>

            <section className={`border-y border-white/10 bg-[#0d1936] py-12 ${latest.length ? "" : "hidden"}`}>
              <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
                <div className="mb-7 flex items-center justify-between gap-3">
                  <h2 className="text-2xl font-bold tracking-tight text-[#f04b68] sm:text-3xl">
                    Lajmet e fundit{isAll ? "" : ` · ${edition.label}`}
                  </h2>
                  <Link href="/lajmet" className="flex items-center gap-2 text-sm font-semibold text-white/80 transition-colors hover:text-[#f04b68]">
                    Shiko të gjitha <Icon name="arrow" size={18} />
                  </Link>
                </div>

                <div className={`grid gap-10 ${mostRead.length ? "lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]" : ""}`}>
                  <div className={`grid gap-9 sm:grid-cols-2 ${mostRead.length ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
                    {(mostRead.length ? latest.slice(0, 6) : latest).map((article) => (
                      <NewsCard key={article.id} article={article} />
                    ))}
                  </div>
                  {mostRead.length > 0 && <MostReadBox items={mostRead} />}
                </div>
              </div>
            </section>

            {/* NJOFTIMET */}
            <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 sm:py-12 empty:hidden">
              <NotifyBox />
            </div>

            {/* REKLAMA: pas "Lajmet e fundit" */}
            <div className="mx-auto max-w-[1280px] px-4 pb-10 sm:px-6 sm:pb-12 empty:hidden">
              <AdSlot position="latest-news" autoHeight />
            </div>

            {/* TEMPULLI TECH: blloku me ngjyren e vet (vetem ne "Te gjitha") */}
            <HomeBlock k="home_tech">
{chosenAll && (
              <div className="mx-auto max-w-[1280px] px-4 pb-4 pt-10 sm:px-6 sm:pt-14 empty:hidden">
                <TechHomeBlock />
              </div>
            )}
            </HomeBlock>

            {/* EVENTET NE KOSOVE (te gjitha edicionet) */}
            <HomeBlock k="home_evente">
<div className="mx-auto max-w-[1280px] px-4 pt-10 sm:px-6 empty:hidden">
              <EventsStrip />
            </div>
            </HomeBlock>

            {/* TEMPULLI+: eventet dhe podcastet, del vetem kur ka */}
            <HomeBlock k="home_plus">
<div className="mx-auto max-w-[1280px] px-4 pt-10 sm:px-6 empty:hidden">
              <PlusStrip />
            </div>
            </HomeBlock>

            {/* Shpalljet (Shit–Bli & Punë) brenda ballines, sipas edicionit */}
            <HomeBlock k="home_shpallje">
<div className="mx-auto max-w-[1280px] px-4 pb-14 pt-12 sm:px-6">
              <ListingsStrip region={edition.key === "lugina" ? "lugina" : edition.key === "kosove" ? "kosove" : "all"} />
            </div>
            </HomeBlock>

            <HomeBlock k="home_video">
<section className="border-t border-white/10 bg-[#0B0D0F] py-12">
              <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
                <VideoStories />
              </div>
            </section>
            </HomeBlock>
            <section className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6">
              <div className="grid gap-10">
                {/* Blloqet sipas rubrikave */}
                <div className="min-w-0">
                  {blocks.length > 0 ? (
                    <div className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                      {blocks.map((b) => (
                        <div key={b.name} className="min-w-0">
                          <div className="mb-4 flex items-center justify-between gap-3 border-b-2 pb-2.5" style={{ borderColor: b.color }}>
                            <h2 className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight">
                              <span className="h-3 w-3 shrink-0 rounded-sm" style={{ background: b.color }} aria-hidden="true" />
                              <Link href={b.href} className="hover:text-[#ff647e]">{b.name}</Link>
                            </h2>
                            <Link href={b.href} className="shrink-0 text-sm font-semibold text-white/70 hover:text-[#f04b68]">
                              Më shumë →
                            </Link>
                          </div>

                          <Link href={`/${b.items[0].slug}`} className="group block">
                            <div className="aspect-[16/9] overflow-hidden rounded-md bg-[#17284b]">
                              <ArticleImage article={b.items[0]} className="transition-transform duration-500 group-hover:scale-[1.04]" />
                            </div>
                            <h3 className="mt-3 line-clamp-3 text-lg font-extrabold leading-snug group-hover:text-[#ff647e]">
                              {b.items[0].title}
                            </h3>
                          </Link>

                          <ul className="mt-3">
                            {b.items.slice(1).map((a) => (
                              <li key={a.id} className="tp-line border-t border-white/10">
                                <Link href={`/${a.slug}`} className="group flex gap-3 py-3">
                                  <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: b.color }} aria-hidden="true" />
                                  <span className="line-clamp-2 text-[15px] font-bold leading-snug group-hover:text-[#ff647e]">{a.title}</span>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  ) : more.length === 0 ? null : (
                    <>
                      <h2 className="mb-6 flex items-center gap-3 text-2xl font-bold text-[#f04b68] sm:text-3xl">
                        <span className="tp-live-dot" aria-hidden="true" />
                        Në fokus
                      </h2>
                      <div className="grid gap-x-8 sm:grid-cols-2">
                        {more.map((article) => (
                          <Link key={article.id} href={`/${article.slug}`} className="tp-line group flex min-w-0 gap-4 border-b border-white/10 py-4">
                            <div className="h-[72px] w-[108px] shrink-0 overflow-hidden rounded-md bg-[#17284b]">
                              <ArticleImage article={article} />
                            </div>
                            <h3 className="line-clamp-3 text-[15px] font-bold leading-snug group-hover:text-[#ff647e]">{article.title}</h3>
                          </Link>
                        ))}
                      </div>
                    </>
                  )}
                </div>

              </div>
            </section>

            {/* Shkurtesat: kompakte, nje rresht (Feed/Grid, Pune & Shit-Bli, Te ruajturat & App) */}
            <HomeBlock k="home_shkurtesat">
<section className="mx-auto max-w-[1280px] px-4 pb-4 pt-2 sm:px-6">
              <div className="grid gap-3 md:grid-cols-3">
                {[
                  { icon: <Icon name="feed" />, title: "Lexo si të duash", links: [["/discover", "Feed"], ["/discover?view=grid", "Grid"]] },
                  {
                    icon: (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <rect x="3" y="7" width="18" height="14" rx="2" />
                        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18" />
                      </svg>
                    ),
                    title: "Punë & Shit–Bli",
                    links: [["/pune", "Punë"], ["/shit-bli", "Shit–Bli"]],
                  },
                  {
                    icon: (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z" />
                      </svg>
                    ),
                    title: "Ruaji për më vonë",
                    links: [["/discover?saved=1", "Të ruajturat"], ["/app", "Aplikacioni"]],
                  },
                ].map((c) => (
                  <div key={c.title} className="tp-box flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2.5 rounded-xl px-3.5 py-3 sm:flex-nowrap sm:px-4">
                    <span className="tp-box-icon shrink-0 scale-90">{c.icon}</span>
                    <p className="tp-box-title min-w-0 flex-1 truncate text-[15px] font-bold">{c.title}</p>
                    <div className="flex w-full gap-1.5 sm:w-auto sm:shrink-0">
                      {c.links.map(([href, label], i) => (
                        <Link key={href} href={href} className={`${i === 0 ? "tp-box-btn" : "tp-box-btn2"} flex-1 whitespace-nowrap rounded-lg px-3 py-2 text-center text-xs font-bold sm:flex-none sm:py-1.5`}>
                          {label}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
            </HomeBlock>
          </>
        )}
      </main>

      {/* REKLAMA: Footer + Sticky mobile */}
      <div className="mx-auto w-full max-w-[1280px] px-4 py-10 sm:px-6 empty:hidden">
        <AdSlot position="footer" autoHeight />
      </div>
      <AdSlot position="sticky-mobile" height="70px" fixedHeight label="REKLAMË" />

      <NewSinceVisit />
      <Footer className="" />
    </div>
  );
}

/* Me te lexuarat (sot) – kolona anash te "Lajmet e fundit" */
function MostReadBox({ items: mostRead }: { items: Article[] }) {
  return (
    <aside className="tp-box h-fit rounded-2xl p-6 lg:sticky lg:top-24" aria-label="Më të lexuarat">
                    <div className="mb-5 flex items-baseline justify-between gap-3">
                      <h2 className="tp-box-title text-xl font-bold">Më të lexuarat</h2>
                      <span className="tp-box-text text-[11px] font-semibold uppercase tracking-wider">Sot</span>
                    </div>

                    <Link href={`/${mostRead[0].slug}`} className="group block">
                      <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-[#17284b]">
                        <ArticleImage article={mostRead[0]} className="transition-transform duration-500 group-hover:scale-[1.04]" />
                        <span className="absolute left-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-base font-black" style={{ background: "#D41C3D", color: "#fff" }}>1</span>
                      </div>
                      <h3 className="tp-box-title mt-3 line-clamp-3 text-[17px] font-extrabold leading-snug group-hover:text-[#ff647e]">
                        {mostRead[0].title}
                      </h3>
                    </Link>

                    <ol className="mt-4">
                      {mostRead.slice(1).map((article, i) => (
                        <li key={article.id} className="tp-line border-t border-white/10">
                          <Link href={`/${article.slug}`} className="group flex items-start gap-4 py-3.5">
                            <span className="w-7 shrink-0 text-3xl font-black leading-none" style={{ color: "#D41C3D" }}>{i + 2}</span>
                            <span className="tp-box-title line-clamp-3 text-[15px] font-bold leading-snug group-hover:text-[#ff647e]">
                              {article.title}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ol>
                  </aside>
  );
}
