"use client";
import DesktopViewButton from "./DesktopViewButton";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";

type Article = {
  id: number;
  title: string;
  slug: string;
  category: string | null;
  subcategory: string | null;
  image_url: string | null;
  lead: string | null;
  created_at: string;
};

export default function MobileDiscoverFeed({
  brand = "info",
}: {
  brand?: "info" | "tech";
}) {
  const isTech = brand === "tech";
  const accent = isTech ? "#288B5F" : "#D41C3D";
  const brandName = isTech ? "TEMPULLI TECH" : "TEMPULLI INFO";

  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [mode, setMode] = useState<"feed" | "grid">("feed");
  const [savedOnly, setSavedOnly] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    if (params.get("saved") === "1") {
      setSavedOnly(true);
      setMode("grid");
    } else if (params.get("view") === "grid") {
      setSavedOnly(false);
      setMode("grid");
    } else {
      setSavedOnly(false);
      setMode("feed");
    }
  }, []);
  const [saved, setSaved] = useState<number[]>([]);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [category, setCategory] = useState("Të gjitha");
  const [reload, setReload] = useState(0);
  const [notice, setNotice] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);

  const feedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const value = JSON.parse(
        localStorage.getItem("tempulli-saved") || "[]"
      );
      if (Array.isArray(value)) {
        setSaved(value.filter((id) => typeof id === "number"));
      }
    } catch {
      setSaved([]);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError(false);

      try {
        let request = supabase
          .from("posts")
          .select(
            "id,title,slug,category,subcategory,image_url,lead,created_at"
          )
          .eq("status", "published")
          .order("created_at", { ascending: false })
          .order("id", { ascending: false })
          .limit(100);

        if (isTech) {
          request = request.in("subcategory", [
            "Teknologji",
            "Telefona",
            "Lojëra",
          ]);
        }

        const { data, error: requestError } = await request;

        if (requestError) throw requestError;
        if (active) setArticles((data || []) as Article[]);
      } catch (err) {
        console.error("MobileDiscoverFeed:", err);
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [isTech, reload]);

  const categories = isTech
    ? ["Të gjitha", "Teknologji", "Telefona", "Lojëra"]
    : ["Të gjitha", ...Array.from(
        new Set(articles.map((a) => a.category).filter(
          (value): value is string => Boolean(value)
        ))
      )];

  const filtered = articles.filter((article) => {
    if (savedOnly && !saved.includes(article.id)) return false;

    if (category !== "Të gjitha") {
      const value = isTech ? article.subcategory : article.category;
      if ((value || "").toLowerCase() !== category.toLowerCase()) {
        return false;
      }
    }

    if (query.trim()) {
      const content = `${article.title} ${article.lead || ""}`.toLowerCase();
      if (!content.includes(query.toLowerCase().trim())) return false;
    }

    return true;
  });

  function toggleSaved(id: number) {
    const next = saved.includes(id)
      ? saved.filter((item) => item !== id)
      : [...saved, id];

    try {
      localStorage.setItem("tempulli-saved", JSON.stringify(next));
      setSaved(next);
      setNotice(
        next.includes(id)
          ? "Lajmi u ruajt."
          : "Lajmi u hoq nga të ruajturat."
      );
    } catch (error) {
      console.error("Save failed:", error);
      setNotice("Ruajtja nuk funksionoi. Provo përsëri.");
    }
  }

  async function share(article: Article) {
    const url = `${window.location.origin}/article/${article.slug}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: article.title,
          url,
        });
        return;
      }

      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setNotice("Linku u kopjua.");
        return;
      }

      window.prompt("Kopjo linkun e lajmit:", url);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }

      console.error("Share failed:", error);
      window.prompt("Kopjo linkun e lajmit:", url);
    }
  }
  function openFeed(index: number) {
    setMode("feed");
    setCurrentIndex(index);
    requestAnimationFrame(() => {
      const feed = feedRef.current;
      if (!feed) return;
      feed.scrollTop = index * feed.clientHeight;
    });
  }

  function changeMode(next: "feed" | "grid") {
    setMode(next);
    setCurrentIndex(0);
    setSavedOnly(false);
    if (feedRef.current) feedRef.current.scrollTop = 0;
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col overflow-hidden bg-[#090b0d] text-white lg:hidden"
      style={{ "--mobile-accent": accent } as React.CSSProperties}
    >
      {/* COMPACT HEADER */}
      <header className="z-20 shrink-0 border-b border-white/10 bg-[#0b0e10]/95 px-4 pt-[max(env(safe-area-inset-top),12px)]">
        <div className="flex h-12 items-center justify-between gap-3">
          <Link
            href={isTech ? "/teknologji" : "/discover"}
            className="text-[21px] font-black tracking-[-1px]"
          >
            TEMPULLI{" "}
            <span style={{ color: accent }}>
              {isTech ? "TECH" : "INFO"}
            </span>
          </Link>
<DesktopViewButton brand={brand} />


          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(!searchOpen)}
              aria-label="Kërko lajme"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10"
            >
              <SearchIcon />
            </button>
            <Link
              href={isTech ? "/discover" : "/teknologji"}
              className="rounded-full border border-white/20 px-3 py-2 text-[11px] font-bold"
            >
              {isTech ? "INFO" : "TECH"}
            </Link>
          </div>
        </div>

        {searchOpen && (
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setCurrentIndex(0);
            }}
            placeholder="Kërko lajme..."
            className="mb-3 h-11 w-full rounded-xl border border-white/15 bg-white/10 px-4 text-sm text-white outline-none"
          />
        )}

        <div className="flex h-11 items-center gap-6 overflow-x-auto whitespace-nowrap [scrollbar-width:none]">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                setCategory(item);
                setCurrentIndex(0);
                if (feedRef.current) feedRef.current.scrollTop = 0;
              }}
              className="relative h-full shrink-0 text-[13px] font-bold"
              style={{
                color: category === item ? "#fff" : "#9ca3af",
              }}
            >
              {item}
              {category === item && (
                <span
                  className="absolute bottom-0 left-0 right-0 h-[3px] rounded-full"
                  style={{ background: accent }}
                />
              )}
            </button>
          ))}
        </div>
      </header>

      {/* CONTENT */}
      <main className="relative min-h-0 flex-1">
        {loading ? (
          <div className="flex h-full items-center justify-center text-sm text-white/60">
            Duke ngarkuar lajmet...
          </div>
        ) : error ? (
          <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
            <p>Lajmet nuk u ngarkuan.</p>
            <button
              onClick={() => setReload((value) => value + 1)}
              className="rounded-xl px-5 py-3 font-bold text-white"
              style={{ background: accent }}
            >
              Provo përsëri
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex h-full items-center justify-center px-6 text-center text-white/60">
            Nuk ka lajme në këtë listë.
          </div>
        ) : mode === "feed" ? (
          <div
            ref={feedRef}
            onScroll={(event) => {
              const element = event.currentTarget;
              const index = Math.round(
                element.scrollTop / Math.max(element.clientHeight, 1)
              );
              setCurrentIndex(index);
            }}
            className="h-full snap-y snap-mandatory overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {filtered.map((article, index) => (
              <article
                key={article.id}
                className="relative h-full w-full snap-start snap-always overflow-hidden bg-[#171b1e]"
              >
                {article.image_url ? (
                  <img
                    src={article.image_url}
                    alt={article.title}
                    loading={index < 2 ? "eager" : "lazy"}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-3xl font-black text-white/30">
                    {brandName}
                  </div>
                )}

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/20 via-transparent via-35% to-black" />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent opacity-90" />

                {/* ACTION RAIL */}
                <div className="pointer-events-auto absolute bottom-[155px] right-3 z-[60] flex flex-col gap-5">
                  <button
                    type="button"
                    onClick={() => toggleSaved(article.id)}
                    aria-label="Ruaj lajmin"
                    aria-pressed={saved.includes(article.id)}
                    className="flex h-12 w-12 items-center justify-center rounded-full bg-black/40 backdrop-blur"
                    style={{
                      color: saved.includes(article.id) ? accent : "white",
                    }}
                  >
                    <BookmarkIcon filled={saved.includes(article.id)} />
                  </button>
                  <button
                    type="button"
                    onClick={() => share(article)}
                    aria-label="Shpërndaj lajmin"
                    className="flex h-12 w-12 items-center justify-center rounded-full bg-black/40 backdrop-blur"
                  >
                    <ShareIcon />
                  </button>
                </div>

                {/* ARTICLE OVERLAY */}
                <div className="absolute inset-x-0 bottom-0 z-10 px-5 pb-6 pr-[74px]">
                  <div
                    className="mb-3 inline-flex rounded-md px-2.5 py-1 text-[10px] font-black uppercase tracking-wider"
                    style={{ background: accent }}
                  >
                    {(isTech ? article.subcategory : article.category) || "LAJME"}
                  </div>

                  <h2 className="mb-3 line-clamp-4 text-[clamp(23px,6.5vw,33px)] font-black leading-[1.12] tracking-tight">
                    {article.title}
                  </h2>

                  {article.lead && (
                    <p className="mb-4 line-clamp-2 text-[13px] leading-relaxed text-white/75">
                      {article.lead}
                    </p>
                  )}

                  <Link
                    href={`/article/${article.slug}`}
                    className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-[13px] font-black text-white"
                    style={{ background: accent }}
                  >
                    Lexo lajmin <span aria-hidden>↗</span>
                  </Link>

                  <div className="mt-4 flex items-center gap-2 text-[10px] font-semibold text-white/55">
                    <span>↕</span>
                    <span>
                      {index + 1} / {filtered.length} · Rrëshqit për lajmin tjetër
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="h-full overflow-y-auto px-3 py-4">
            <div className="columns-2 gap-3">
              {filtered.map((article, index) => (
                <article
                  key={article.id}
                  className="relative mb-3 break-inside-avoid overflow-hidden rounded-xl border border-white/10 bg-[#171b1e]"
                >
                  {savedOnly && (
                    <button
                      type="button"
                      onClick={() => toggleSaved(article.id)}
                      aria-label="Hiq nga të ruajturat"
                      title="Hiq nga të ruajturat"
                      className="absolute right-2 top-2 z-30 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/80 text-lg font-bold text-white shadow-lg"
                    >
                      ×
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => openFeed(index)}
                    className="block w-full text-left"
                  >
                    <div
                      className={`relative overflow-hidden bg-[#252a2d] ${
                        index % 5 === 0
                          ? "aspect-[3/5]"
                          : index % 3 === 0
                          ? "aspect-[4/5]"
                          : "aspect-[4/4]"
                      }`}
                    >
                      {article.image_url ? (
                        <img
                          src={article.image_url}
                          alt={article.title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm font-black">
                          TEMPULLI
                        </div>
                      )}
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-3 pt-10">
                        <span
                          className="text-[9px] font-black uppercase"
                          style={{ color: accent }}
                        >
                          {(isTech ? article.subcategory : article.category) || "LAJME"}
                        </span>
                      </div>
                    </div>
                    <h3 className="line-clamp-3 px-3 pt-3 text-[13px] font-extrabold leading-snug">
                      {article.title}
                    </h3>
                  </button>

                  <div className="flex items-center justify-between px-3 pb-3 pt-2">
                    <button
                      onClick={() => toggleSaved(article.id)}
                      aria-label={savedOnly ? "Hiq nga të ruajturat" : "Ruaj lajmin"}
                      title={savedOnly ? "Hiq nga të ruajturat" : "Ruaj lajmin"}
                      style={{
                        color: saved.includes(article.id) ? accent : "#aaa",
                      }}
                    >
                      <BookmarkIcon filled={saved.includes(article.id)} />
                    </button>
                    <Link
                      href={`/article/${article.slug}`}
                      aria-label="Lexo lajmin"
                      style={{ color: accent }}
                      className="text-xl font-bold"
                    >
                      ↗
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </main>
      {/* BOTTOM NAVIGATION */}
      <nav className="z-20 grid shrink-0 grid-cols-4 border-t border-white/10 bg-[#0b0e10] pb-[max(env(safe-area-inset-bottom),8px)] pt-2">
        <button
          type="button"
          onClick={() => changeMode("feed")}
          className="flex flex-col items-center gap-1 py-1 text-[10px] font-bold"
          style={{ color: mode === "feed" && !savedOnly ? accent : "#9ca3af" }}
        >
          <FeedIcon />
          Feed
        </button>

        <button
          type="button"
          onClick={() => changeMode("grid")}
          className="flex flex-col items-center gap-1 py-1 text-[10px] font-bold"
          style={{ color: mode === "grid" && !savedOnly ? accent : "#9ca3af" }}
        >
          <GridIcon />
          Pamje Grid
        </button>

        <button
          type="button"
          onClick={() => {
            setSavedOnly(true);
            setMode("grid");
          }}
          className="flex flex-col items-center gap-1 py-1 text-[10px] font-bold"
          style={{ color: savedOnly ? accent : "#9ca3af" }}
        >
          <BookmarkIcon />
          Ruajtura
        </button>

        <Link
          href={isTech ? "/discover" : "/teknologji"}
          className="flex flex-col items-center gap-1 py-1 text-[10px] font-bold text-gray-400"
        >
          <SwitchIcon />
          {isTech ? "Info" : "Tech"}
        </Link>
      </nav>
    </div>
  );
}

function SearchIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="7" />
      <path d="m16 16 5 5" />
    </svg>
  );
}

function BookmarkIcon({ filled = false }: { filled?: boolean }) {
  return (
    <svg width="23" height="23" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8">
      <path d="M5 4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v18l-7-5-7 5z" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 16V3m0 0L7 8m5-5 5 5" />
      <path d="M5 13v7h14v-7" />
    </svg>
  );
}

function FeedIcon() {
  return (
    <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="4" y="3" width="16" height="18" rx="3" />
      <path d="M8 8h8M8 12h8M8 16h5" />
    </svg>
  );
}

function GridIcon() {
  return (
    <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  );
}

function SwitchIcon() {
  return (
    <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 7h16m-4-4 4 4-4 4M20 17H4m4-4-4 4 4 4" />
    </svg>
  );
}
