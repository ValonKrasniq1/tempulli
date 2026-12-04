"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";
import EditorialNav from "./EditorialNav";

type Article = {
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
const PAGE_SIZE = 9;

const categories = [
  "Të gjitha",
  "Kosova",
  "Bota",
  "Sport",
  "Teknologji",
  "Magazina",
  "Shëndeti",
];

function categoryMatches(article: Article, selected: string) {
  const category = (article.category || "").toLocaleLowerCase("sq");
  const subcategory = (article.subcategory || "").toLocaleLowerCase("sq");

  if (selected === "Të gjitha") return true;

  if (selected === "Kosova") {
    return category.includes("kosov") || subcategory.includes("kosov");
  }

  if (selected === "Bota") {
    return subcategory.includes("bot") ||
      subcategory.includes("evrop") ||
      subcategory.includes("rajon");
  }

  if (selected === "Sport") {
    return category.includes("sport");
  }

  if (selected === "Teknologji") {
    return category.includes("teknologji") ||
      category.includes("tech") ||
      subcategory.includes("teknologji") ||
      subcategory.includes("telefona") ||
      subcategory.includes("automjete");
  }

  if (selected === "Magazina") {
    return category.includes("magazina");
  }

  if (selected === "Shëndeti") {
    return subcategory.includes("shëndet") ||
      subcategory.includes("shendet");
  }

  return true;
}

function articleCategory(article: Article) {
  return article.subcategory || article.category || "Lajme";
}

function ArticlePhoto({
  article,
  className = "",
}: {
  article: Article;
  className?: string;
}) {
  return (
    <div className={`overflow-hidden rounded-xl bg-[#202327] ${className}`}>
      {article.image_url ? (
        <img
          src={article.image_url}
          alt={article.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.025]"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-2xl font-black tracking-tight text-white/20">
          TEMPULLI.
        </div>
      )}
    </div>
  );
}

function BookmarkButton({
  active,
  onClick,
}: {
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={active ? "Hiq nga të ruajturat" : "Ruaje lajmin"}
      title={active ? "Hiq nga të ruajturat" : "Ruaje lajmin"}
      onClick={onClick}
      className="rounded-lg p-2 text-white/60 transition hover:bg-white/10 hover:text-white"
    >
      <svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill={active ? RED : "none"}
        stroke={active ? RED : "currentColor"}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M6 4h12v17l-6-4-6 4V4Z" />
      </svg>
    </button>
  );
}

export default function DiscoverDesktopV2() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [view, setView] = useState<"feed" | "grid">("feed");
  const [category, setCategory] = useState("Të gjitha");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [savedOnly, setSavedOnly] = useState(false);
  const [saved, setSaved] = useState<number[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("tempulli-desktop-saved");
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setSaved(parsed.filter((id): id is number => typeof id === "number"));
        }
      }
    } catch {
      // Ruajtjet lokale janë opsionale.
    }

    async function load() {
      const { data, error: queryError } = await supabase
        .from("posts")
        .select("id,title,slug,category,subcategory,image_url,lead,created_at")
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(1000);

      if (queryError) {
        setError(queryError.message);
      } else {
        setArticles((data || []) as Article[]);
      }

      setLoading(false);
    }

    void load();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("tempulli-desktop-saved", JSON.stringify(saved));
    } catch {
      // Nuk bllokojmë leximin nëse storage është i kufizuar.
    }
  }, [saved]);

  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("sq");

    return articles.filter((article) => {
      if (!categoryMatches(article, category)) return false;
      if (savedOnly && !saved.includes(article.id)) return false;

      if (query) {
        const searchable = [
          article.title,
          article.lead,
          article.category,
          article.subcategory,
        ]
          .filter(Boolean)
          .join(" ")
          .toLocaleLowerCase("sq");

        if (!searchable.includes(query)) return false;
      }

      return true;
    });
  }, [articles, category, search, savedOnly, saved]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  function toggleSaved(id: number) {
    setSaved((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  function changeCategory(next: string) {
    setCategory(next);
    setPage(1);
    setSavedOnly(false);
  }

  return (
    <div className="min-h-screen bg-[#0B0D0F] text-white">
      <EditorialNav />

      <main className="mx-auto max-w-[1280px] px-5 pb-20 pt-10 sm:px-7">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-5">
          <div>
            <h1 className="text-3xl font-black tracking-tight">
              {savedOnly ? "Të ruajturat" : "Discover"}
            </h1>
            <p className="mt-1 text-sm text-white/45">
              Informohu. Zbulo. Lexo.
            </p>
          </div>

          <div className="flex items-center gap-3">
  <Link
    href="/"
    className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#191B1F] px-4 py-3 text-sm font-semibold text-white/75 transition hover:border-[#D41C3D] hover:text-white"
  >
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="14" rx="2"/>
      <path d="M8 22h8M12 18v4"/>
    </svg>
    Klasike
  </Link>
  <div className="inline-flex rounded-xl border border-white/10 bg-[#191B1F] p-1">
            {(["feed", "grid"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setView(item);
                  setPage(1);
                }}
                className={`rounded-lg px-5 py-2.5 text-sm font-bold transition ${
                  view === item
                    ? "bg-[#D41C3D] text-white"
                    : "text-white/55 hover:text-white"
                }`}
              >
                {item === "feed" ? "☷ Feed" : "▦ Grid"}
              </button>
            ))}
          </div>
          </div>
        </div>

        <div className="mb-7 flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Kërko lajme..."
            className="min-w-[180px] flex-1 rounded-xl border border-white/10 bg-[#191B1F] px-4 py-3 text-sm text-white outline-none placeholder:text-white/35 focus:border-[#D41C3D]"
          />

          <button
            type="button"
            onClick={() => {
              setSavedOnly(!savedOnly);
              setPage(1);
            }}
            className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${
              savedOnly
                ? "border-[#D41C3D] bg-[#D41C3D]/15 text-white"
                : "border-white/10 bg-[#191B1F] text-white/70 hover:text-white"
            }`}
          >
            ♧ Të ruajturat ({saved.length})
          </button>
        </div>

        <div className="mb-8 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none]">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => changeCategory(item)}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                category === item
                  ? "border-[#D41C3D] bg-[#D41C3D] text-white"
                  : "border-white/10 bg-[#17191C] text-white/55 hover:text-white"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4 text-xs text-white/45">
          <span>{filtered.length} lajme · {category}</span>
          <span>{view === "feed" ? "Feed Desktop" : "Grid Desktop"}</span>
        </div>

        {loading ? (
          <div className="py-24 text-center text-white/50">
            Duke ngarkuar lajmet...
          </div>
        ) : error ? (
          <div className="py-24 text-center text-red-400">
            Gabim gjatë ngarkimit: {error}
          </div>
        ) : visible.length === 0 ? (
          <div className="py-24 text-center text-white/50">
            Nuk u gjetën lajme.
          </div>
        ) : view === "feed" ? (
          <div className="space-y-7">
            {visible.map((article, index) => (
              <article
                key={article.id}
                className="group grid gap-5 border-b border-white/10 pb-7 sm:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)]"
              >
                <Link href={`/article/${article.slug}`} className="block">
                  <ArticlePhoto
                    article={article}
                    className={`w-full ${
                      index === 0 ? "aspect-[16/10]" : "aspect-[16/9]"
                    }`}
                  />
                </Link>

                <div className="flex min-w-0 flex-col justify-center">
                  <span className="mb-3 text-[11px] font-bold uppercase tracking-wider text-[#F25B76]">
                    {articleCategory(article)}
                  </span>

                  <Link href={`/article/${article.slug}`}>
                    <h2 className={`font-bold leading-tight transition group-hover:text-[#FF647E] ${
                      index === 0 ? "text-3xl" : "text-xl"
                    }`}>
                      {article.title}
                    </h2>
                  </Link>

                  {article.lead && (
                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-white/50">
                      {article.lead}
                    </p>
                  )}

                  <div className="mt-5 flex items-center justify-between">
                    <time className="text-xs text-white/35">
                      {article.created_at
                        ? new Date(article.created_at).toLocaleDateString("sq-AL")
                        : ""}
                    </time>

                    <BookmarkButton
                      active={saved.includes(article.id)}
                      onClick={() => toggleSaved(article.id)}
                    />
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((article) => (
              <article key={article.id} className="group min-w-0">
                <Link href={`/article/${article.slug}`} className="block">
                  <ArticlePhoto
                    article={article}
                    className="aspect-[16/10] w-full"
                  />
                </Link>

                <div className="mt-4 text-[11px] font-bold uppercase tracking-wider text-[#F25B76]">
                  {articleCategory(article)}
                </div>

                <Link href={`/article/${article.slug}`}>
                  <h2 className="mt-2 line-clamp-3 text-lg font-bold leading-snug transition group-hover:text-[#FF647E]">
                    {article.title}
                  </h2>
                </Link>

                <div className="mt-3 flex items-center justify-between">
                  <time className="text-xs text-white/35">
                    {article.created_at
                      ? new Date(article.created_at).toLocaleDateString("sq-AL")
                      : ""}
                  </time>

                  <BookmarkButton
                    active={saved.includes(article.id)}
                    onClick={() => toggleSaved(article.id)}
                  />
                </div>
              </article>
            ))}
          </div>
        )}

        {!loading && !error && totalPages > 1 && (
          <nav
            aria-label="Faqëzimi i lajmeve"
            className="mt-12 flex flex-wrap items-center justify-center gap-2"
          >
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
              className="rounded-lg border border-white/15 px-4 py-2 disabled:opacity-30"
            >
              ‹
            </button>

            {Array.from({ length: totalPages }, (_, index) => index + 1).map(
              (number) => (
                <button
                  key={number}
                  type="button"
                  onClick={() => setPage(number)}
                  className={`h-10 min-w-10 rounded-lg border px-3 text-sm font-bold ${
                    currentPage === number
                      ? "border-[#D41C3D] bg-[#D41C3D]"
                      : "border-white/15 hover:bg-white/10"
                  }`}
                >
                  {number}
                </button>
              )
            )}

            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setPage(currentPage + 1)}
              className="rounded-lg border border-white/15 px-4 py-2 disabled:opacity-30"
            >
              ›
            </button>
          </nav>
        )}
      </main>
    </div>
  );
}