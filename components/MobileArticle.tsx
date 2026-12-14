"use client";

import NotifyBox from "./NotifyBox";
import ListingsStrip from "./ListingsStrip";
import TechMoreBox from "./TechMoreBox";
import ReadingTools from "./ReadingTools";
import KeyPoints from "./KeyPoints";
import { readingMinutes } from "../lib/reading";
import ArticleBody from "./ArticleBody";
import { rubrikaLabel } from "../lib/rubrikat";
import ReadNext from "./ReadNext";
import ShareBar from "./ShareBar";
import { setSaved as storeSaved } from "../lib/saved";
import NextUpBar from "./NextUpBar";
import type { ReadItem } from "../lib/readNext";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Article = {
  id: number;
  title: string;
  slug: string;
  category: string | null;
  subcategory: string | null;
  image_url: string | null;
  lead: string | null;
  key_points?: string | null;
  content: string | null;
  created_at: string | null;
  author_name?: string | null;
  is_sponsored?: boolean;
  sponsor_name?: string | null;
  source_name?: string | null;
  source_url?: string | null;
  image_caption?: string | null;
  tags?: string[];
};

export default function MobileArticle({
  article,
  related = [],
  popular = [],
}: {
  article: Article;
  related?: ReadItem[];
  popular?: ReadItem[];
}) {
  const router = useRouter();

  const isTech =
    ["teknologji", "telefona", "lojëra"].includes(
      (article.subcategory || "").toLowerCase()
    ) ||
    (article.category || "").toLowerCase().includes("tech");

  const accent = isTech ? "#288B5F" : "#D41C3D";

  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const ids = JSON.parse(
        localStorage.getItem("tempulli-saved") || "[]"
      );

      const isSaved = Array.isArray(ids) && ids.includes(article.id);
      queueMicrotask(() => setSaved(isSaved));
    } catch {
      queueMicrotask(() => setSaved(false));
    }
  }, [article.id]);

  function toggleSaved() {
    let ids: number[] = [];

    try {
      const value = JSON.parse(
        localStorage.getItem("tempulli-saved") || "[]"
      );

      if (Array.isArray(value)) {
        ids = value.filter(
          (id): id is number => typeof id === "number"
        );
      }
    } catch {
      ids = [];
    }

    const next = ids.includes(article.id)
      ? ids.filter((id) => id !== article.id)
      : [...ids, article.id];

    storeSaved(next);
    setSaved(next.includes(article.id));
  }

  async function share() {
    const url = window.location.href;

    try {
      if (navigator.share) {
        await navigator.share({
          title: article.title,
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        window.alert("Linku u kopjua.");
      }
    } catch {
      // Dialogu i shpërndarjes mund të anulohet.
    }
  }

  const months = [
    "janar", "shkurt", "mars", "prill",
    "maj", "qershor", "korrik", "gusht",
    "shtator", "tetor", "nëntor", "dhjetor"
  ];

  const dateValue = article.created_at
    ? new Date(article.created_at)
    : null;

  const date =
    dateValue && !Number.isNaN(dateValue.getTime())
      ? `${dateValue.getUTCDate()} ${
          months[dateValue.getUTCMonth()]
        } ${dateValue.getUTCFullYear()}`
      : "";
  return (
    <main className="min-h-dvh bg-[#111315] text-[#f5f5f5] lg:hidden">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#111315]/95 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-4">
          <button
            type="button"
            onClick={() => {
              if (window.history.length > 1) {
                router.back();
              } else {
                router.push(isTech ? "/teknologji" : "/discover");
              }
            }}
            aria-label="Kthehu prapa"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5 text-xl"
          >
            ←
          </button>

          <Link
            href={isTech ? "/teknologji" : "/discover"}
            className="text-[19px] font-black tracking-tight"
          >
            TEMPULLI
            <span style={{ color: accent }}>
              {isTech ? " TECH" : " INFO"}
            </span>
          </Link>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={toggleSaved}
              aria-label={
                saved ? "Hiq nga të ruajturat" : "Ruaj lajmin"
              }
              aria-pressed={saved}
              className={`flex h-10 w-10 items-center justify-center rounded-full ${saved ? "" : "tp-art-save"}`}
              style={saved ? { color: accent } : undefined}
            >
              <svg
                width="21"
                height="21"
                viewBox="0 0 24 24"
                fill={saved ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M5 4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v18l-7-5-7 5z" />
              </svg>
            </button>

            <button
              type="button"
              onClick={share}
              aria-label="Shpërndaj lajmin"
              className="flex h-10 w-10 items-center justify-center rounded-full"
            >
              <svg
                width="21"
                height="21"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M12 16V3m0 0L7 8m5-5 5 5" />
                <path d="M5 13v7h14v-7" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <article className="mx-auto max-w-2xl pb-32">
        <div className="px-4 pb-5 pt-6">
          <div className="mb-4 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
            <span
              className="rounded-md px-2.5 py-1 text-white"
              style={{ background: accent }}
            >
              {rubrikaLabel(article.category || article.subcategory?.split(",")[0]) || "Lajme"}
            </span>

            {date && (
              <span className="text-gray-400">{date}</span>
            )}

            <span className="text-gray-400">· {article.author_name || "Redaksia Tempulli"}</span>

            {article.is_sponsored && (
              <span className="rounded px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide" style={{ background: "#F59E0B", color: "#111" }}>
                Sponsorizuar{article.sponsor_name ? ` · ${article.sponsor_name}` : ""}
              </span>
            )}
          </div>

          <h1 className="text-[clamp(25px,6.5vw,32px)] font-extrabold leading-[1.18] tracking-[-0.7px]">
            {article.title}
          </h1>
        </div>

        {article.image_url && (
          <div className="px-4">
            <img
              src={article.image_url}
              alt={article.title}
              className="aspect-[16/10] w-full rounded-xl bg-[#202326] object-cover"
            />
            {article.image_caption && <p className="mt-2 text-xs text-white/50">{article.image_caption}</p>}
          </div>
        )}

        <div className="mx-4 mt-4 flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={toggleSaved}
              aria-label={saved ? "Hiq nga të ruajturat" : "Ruaj lajmin"}
              aria-pressed={saved}
              className={`inline-flex items-center gap-2 text-xs font-bold ${saved ? "" : "tp-art-save"}`}
              style={saved ? { color: accent } : undefined}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8">
                <path d="M5 4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v18l-7-5-7 5z" />
              </svg>
              {saved ? "U ruajt" : "Ruaj"}
            </button>

            <button
              type="button"
              onClick={share}
              aria-label="Shpërndaj lajmin"
              className="inline-flex items-center gap-2 text-xs font-bold text-gray-200"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M12 16V3m0 0L7 8m5-5 5 5" />
                <path d="M5 13v7h14v-7" />
              </svg>
              Shpërndaj
            </button>
          </div>

          <span className="text-[10px] font-black" style={{ color: accent }}>
            {isTech ? "TEMPULLI TECH" : "TEMPULLI INFO"}
          </span>
        </div>
        <div className="px-4 pt-5">
          <div className="mb-5 text-gray-300"><ReadingTools slug={article.slug} minutes={readingMinutes(article.content)} accent={accent} compact /></div>
          {article.lead && (
            <p data-speakable className="mb-6 text-[17px] font-semibold leading-[1.65] text-[#e2e2e2]">
              {article.lead}
            </p>
          )}
          <KeyPoints text={article.key_points} accent={accent} className="mb-7 text-[16px] text-[#f0f0f0]" />

          <ArticleBody text={article.content} inlineRead={related[1] ?? popular[0] ?? null} accent={accent} className="tp-art-m break-words text-[#d1d5db]" />

          {article.tags && article.tags.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {article.tags.map((t) => (
                <a key={t} href={`/search?q=${encodeURIComponent(t)}`} className="rounded-full border border-white/15 px-3 py-1.5 text-sm font-semibold text-white/70">
                  #{t}
                </a>
              ))}
            </div>
          )}

          {article.source_name && (
            <p className="mt-6 border-l-2 border-[#D41C3D] pl-3 text-sm text-white/60">
              Burimi:{" "}
              {article.source_url ? (
                <a href={article.source_url} target="_blank" rel="noopener noreferrer nofollow" className="font-semibold text-white/80 underline">
                  {article.source_name}
                </a>
              ) : (
                <span className="font-semibold text-white/80">{article.source_name}</span>
              )}
            </p>
          )}

          <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <p className="mb-3 text-base font-extrabold text-white">Shpërndaje me miqtë</p>
            <ShareBar url={`https://www.tempulli.info/${article.slug}`} title={article.title} accent={accent} label={false} />
          </div>

          <ReadNext className="mt-10" related={related.filter((r) => r.slug !== (related[1] ?? popular[0])?.slug)} popular={popular} accent={accent} />

          {/tech|teknolog/i.test(article.category || "") && <TechMoreBox className="mt-10" />}

          <ListingsStrip className="mt-10" limit={4} region={article.category === "Lugina e Preshevës" ? "lugina" : "all"} />

          <NotifyBox className="mt-10" />

          <div className="mt-10 border-t border-white/10 pt-5">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-bold text-gray-400">
                {isTech ? "TEMPULLI TECH" : "TEMPULLI INFO"}
              </span>

              <button
                type="button"
                onClick={share}
                className="rounded-lg border border-white/15 px-4 py-2 text-xs font-bold"
              >
                Shpërndaj ↗
              </button>
            </div>

            <Link
              href={isTech ? "/teknologji" : "/discover"}
              className="mt-7 inline-flex items-center gap-2 text-sm font-bold"
              style={{ color: accent }}
            >
              ← Kthehu te lajmet
            </Link>
          </div>
        </div>
      </article>
      <NextUpBar mobile item={related[0] ?? popular[0] ?? null} accent={accent} />
      <nav
        aria-label="Navigimi mobil"
        className="fixed inset-x-0 bottom-0 z-[100] grid grid-cols-4 border-t border-white/10 bg-[#0b0e10] pb-[max(env(safe-area-inset-bottom),8px)] pt-2 lg:hidden"
      >
        <Link
          href={isTech ? "/teknologji" : "/discover"}
          className="flex flex-col items-center gap-1 py-1 text-[10px] font-bold"
          style={{ color: accent }}
        >
          <FeedIcon />
          Feed
        </Link>

        <Link
          href={isTech ? "/teknologji?view=grid" : "/discover?view=grid"}
          className="flex flex-col items-center gap-1 py-1 text-[10px] font-bold"
          style={{ color: "#9ca3af" }}
        >
          <GridIcon />
          Pamje Grid
        </Link>

        <Link
          href="/te-ruajturat"
          className="flex flex-col items-center gap-1 py-1 text-[10px] font-bold"
          style={{ color: "#9ca3af" }}
        >
          <BookmarkIcon />
          Ruajtura
        </Link>

        <Link
          href={isTech ? "/discover" : "/teknologji"}
          className="flex flex-col items-center gap-1 py-1 text-[10px] font-bold text-gray-400"
        >
          <SwitchIcon />
          {isTech ? "Info" : "Tech"}
        </Link>
      </nav>
    </main>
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

function BookmarkIcon({ filled = false }: { filled?: boolean }) {
  return (
    <svg width="23" height="23" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8">
      <path d="M5 4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v18l-7-5-7 5z" />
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
