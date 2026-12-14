"use client";
import TempulliLogo from "./TempulliLogo";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";
import EditorialNav from "./EditorialNav";

type Article = {
  id: string | number;
  title: string;
  slug: string;
  category: string | null;
  subcategory: string | null;
  image_url: string | null;
  lead: string | null;
  created_at: string | null;
};

const PAGE_SIZE = 12;

function isPublished(row: Record<string, unknown>): boolean {
  if (row.is_published === false || row.published === false) {
    return false;
  }

  if (typeof row.status === "string") {
    const status = row.status.toLowerCase().trim();
    if (["draft", "archived", "pending", "scheduled", "unpublished"].includes(status)) {
      return false;
    }
  }

  if (typeof row.is_active === "boolean" && !row.is_active) {
    return false;
  }

  return true;
}

export default function AllNewsPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const { data, error: queryError } = await supabase
        .from("posts")
        .select("id,title,slug,category,subcategory,image_url,lead,created_at")
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(1000);

      if (cancelled) return;

      if (queryError) {
        setError("Lajmet nuk u ngarkuan. Kontrollo lidhjen me Supabase.");
      } else {
        const rows = (data || []) as Record<string, unknown>[];

        const published = rows
          .filter(isPublished)
          .filter(
            (row) =>
              typeof row.slug === "string" &&
              row.slug.length > 0 &&
              typeof row.title === "string"
          )
          .map((row) => ({
            id: String(row.id ?? row.slug),
            title: String(row.title),
            slug: String(row.slug),
            category: typeof row.category === "string" ? row.category : null,
            subcategory: typeof row.subcategory === "string" ? row.subcategory : null,
            image_url: typeof row.image_url === "string" ? row.image_url : null,
            lead: typeof row.lead === "string" ? row.lead : null,
            created_at: typeof row.created_at === "string" ? row.created_at : null,
          }));

        setArticles(published);
      }

      setLoading(false);
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, []);

  const totalPages = Math.max(1, Math.ceil(articles.length / PAGE_SIZE));

  const visible = useMemo(
    () => articles.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [articles, page]
  );

  function changePage(next: number) {
    if (next < 1 || next > totalPages) return;
    setPage(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const pageNumbers = Array.from(
    { length: totalPages },
    (_, index) => index + 1
  ).filter(
    (number) =>
      totalPages <= 7 ||
      number === 1 ||
      number === totalPages ||
      Math.abs(number - page) <= 2
  );

  return (
    <div className="min-h-screen bg-[#0B0D0F] text-white">
      <EditorialNav />

      <main className="min-h-[65vh] bg-[#0d1936]">
        <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 sm:py-14">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-5 border-b border-white/15 pb-7">
            <div>
              <div className="mb-3 text-[11px] font-bold uppercase tracking-[0.22em] text-[#f04b68]">
                TEMPULLI INFO
              </div>

              <h1 className="text-3xl font-black tracking-tight text-[#f04b68] sm:text-5xl">
                Të gjitha lajmet
              </h1>

              <p className="mt-3 text-sm text-[#b9c6df] sm:text-base">
                Informohu për zhvillimet më të fundit nga Kosova dhe bota.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Menyra e leximit */}
              <div className="flex rounded-full border border-white/15 p-1 text-sm font-bold" role="group" aria-label="Mënyra e leximit">
                <Link href="/discover" className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[#c7d3e9] hover:text-white">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM9 8h6M9 12h6" /></svg>
                  Lajm pas lajmi
                </Link>
                <Link href="/discover?view=grid" className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[#c7d3e9] hover:text-white">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" /></svg>
                  Grid
                </Link>
              </div>
              <span className="text-sm text-[#b9c6df]">{loading ? "Duke ngarkuar..." : `${articles.length} lajme`}</span>
            </div>
          </div>

          {loading ? (
            <div className="py-24 text-center text-[#b9c6df]">
              Duke ngarkuar lajmet...
            </div>
          ) : error ? (
            <div className="py-24 text-center text-[#ff8096]">
              {error}
            </div>
          ) : articles.length === 0 ? (
            <div className="py-24 text-center text-[#b9c6df]">
              Nuk ka lajme të publikuara për t'u shfaqur.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4 lg:gap-y-11">
                {visible.map((article) => (
                  <Link
                    key={article.id}
                    href={`/${article.slug}`}
                    className="group block min-w-0"
                  >
                    <div className="aspect-[16/10] overflow-hidden bg-[#17284b]">
                      {article.image_url ? (
                        <img
                          src={article.image_url}
                          alt={article.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.035]"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-lg font-black text-white/25">
                          TEMPULLI.
                        </div>
                      )}
                    </div>

                    <div className="mt-3 text-[10px] font-bold uppercase tracking-wider text-[#f04b68]">
                      {article.category || "LAJME"}
                    </div>

                    <h2 className="mt-2 line-clamp-3 text-sm font-bold leading-snug transition-colors group-hover:text-[#ff647e] sm:text-lg">
                      {article.title}
                    </h2>

                    {article.lead && (
                      <p className="mt-3 hidden line-clamp-3 text-sm leading-6 text-[#b9c6df] sm:block">
                        {article.lead}
                      </p>
                    )}
                  </Link>
                ))}
              </div>

              {totalPages > 1 && (
                <nav
                  aria-label="Faqëzimi i lajmeve"
                  className="mt-14 flex flex-wrap items-center justify-center gap-2 border-t border-white/15 pt-8"
                >
                  <button
                    type="button"
                    onClick={() => changePage(page - 1)}
                    disabled={page === 1}
                    className="h-10 rounded-lg border border-white/20 px-4 text-sm disabled:cursor-not-allowed disabled:opacity-30"
                    aria-label="Faqja paraprake"
                  >
                    ‹
                  </button>

                  {pageNumbers.map((number, index) => (
                    <span key={number} className="flex items-center gap-2">
                      {index > 0 && number - pageNumbers[index - 1] > 1 && (
                        <span className="px-1 text-white/40">…</span>
                      )}

                      <button
                        type="button"
                        onClick={() => changePage(number)}
                        aria-current={page === number ? "page" : undefined}
                        className={`h-10 min-w-10 rounded-lg border px-3 text-sm font-bold transition-colors ${
                          page === number
                            ? "border-[#D41C3D] bg-[#D41C3D] text-white"
                            : "border-white/20 text-white/75 hover:border-[#D41C3D]"
                        }`}
                      >
                        {number}
                      </button>
                    </span>
                  ))}

                  <button
                    type="button"
                    onClick={() => changePage(page + 1)}
                    disabled={page === totalPages}
                    className="h-10 rounded-lg border border-white/20 px-4 text-sm disabled:cursor-not-allowed disabled:opacity-30"
                    aria-label="Faqja tjetër"
                  >
                    ›
                  </button>
                </nav>
              )}

              <p className="mt-5 text-center text-xs text-[#b9c6df]">
                Faqja {page} nga {totalPages}
              </p>
            </>
          )}
        </div>
      </main>

      <footer className="border-t border-white/10 bg-[#202124]">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <Link href="/" className="text-2xl font-black tracking-tight">
              <TempulliLogo size={32} />
            </Link>
            <p className="mt-2 text-sm text-[#aebbd3]">
              Lajme, zhvillime dhe histori nga Kosova dhe bota.
            </p>
          </div>

          <div className="flex flex-wrap gap-5 text-sm text-[#d5dff0]">
            <Link href="/">Kryesore</Link>
            <Link href="/discover">Swipe Feed</Link>
            <Link href="/discover?view=grid">Grid</Link>
            <Link href="/video">Video Stories</Link>
          </div>
        </div>

        <div className="border-t border-white/10 px-4 py-5 text-center text-xs text-[#899ab8]">
          © {new Date().getFullYear()} TEMPULLI. Të gjitha të drejtat e rezervuara.
        </div>
      </footer>
    </div>
  );
}