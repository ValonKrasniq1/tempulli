"use client";
import TempulliLogo from "./TempulliLogo";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";
import EditorialNav from "./EditorialNav";

type VideoItem = {
  id: string;
  title: string;
  category: string;
  thumbnail: string;
  videoUrl: string;
};

const PAGE_SIZE = 12;
const categories = [
  "Të gjitha",
  "Sport",
  "Magazina",
  "Lajme",
  "Teknologji",
];

function getString(
  row: Record<string, unknown>,
  keys: string[]
): string {
  for (const key of keys) {
    const value = row[key];
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }
  return "";
}

function getCategory(value: string) {
  const text = value.toLocaleLowerCase("sq");
  if (text.includes("sport")) return "Sport";
  if (text.includes("magazin") || text.includes("fun")) {
    return "Magazina";
  }
  if (text.includes("tech") || text.includes("teknolog")) {
    return "Teknologji";
  }
  return "Lajme";
}

function youtubeId(url: string): string | null {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");

    if (host === "youtu.be") {
      return parsed.pathname.split("/")[1] || null;
    }

    if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "youtube-nocookie.com"
    ) {
      if (parsed.pathname === "/watch") {
        return parsed.searchParams.get("v");
      }

      const parts = parsed.pathname.split("/").filter(Boolean);
      if (["shorts", "embed", "live"].includes(parts[0])) {
        return parts[1] || null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

function normalizeVideo(
  row: Record<string, unknown>,
  index: number
): VideoItem | null {
  const videoUrl = getString(row, [
    "youtube_url",
    "video_url",
    "videoUrl",
    "video",
    "video_link",
    "media_url",
  ]);

  if (!videoUrl) return null;

  const id = String(row.id ?? index);
  const youtube = youtubeId(videoUrl);

  const thumbnail = getString(row, [
    "thumbnail_url",
    "thumbnail",
    "cover_url",
    "poster_url",
    "image_url",
  ]) || (
    youtube
      ? `https://img.youtube.com/vi/${youtube}/hqdefault.jpg`
      : ""
  );

  return {
    id,
    videoUrl,
    thumbnail,
    title: getString(row, ["title", "caption", "name"]) ||
      "TEMPULLI VIDEO",
    category: getCategory(
      getString(row, ["category", "subcategory"])
    ),
  };
}

function VideoEmbed({
  item,
  active,
}: {
  item: VideoItem;
  active: boolean;
}) {
  const id = youtubeId(item.videoUrl);

  if (!active) {
    return (
      <div className="relative h-full w-full bg-black">
        {item.thumbnail && (
          <img
            src={item.thumbnail}
            alt=""
            className="h-full w-full object-contain"
          />
        )}
        <div className="absolute inset-0 flex items-center justify-center bg-black/25">
          <span className="rounded-full border border-white/50 bg-black/60 px-5 py-4 text-2xl">
            ▶
          </span>
        </div>
      </div>
    );
  }

  if (id) {
    return (
      <iframe
        key={item.id}
        title={item.title}
        src={
          `https://www.youtube-nocookie.com/embed/${id}` +
          "?autoplay=1&mute=1&playsinline=1&rel=0"
        }
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        className="h-full w-full border-0"
      />
    );
  }

  if (/\.(mp4|webm|ogg)(\?|#|$)/i.test(item.videoUrl)) {
    return (
      <video
        key={item.id}
        src={item.videoUrl}
        poster={item.thumbnail || undefined}
        controls
        autoPlay
        muted
        playsInline
        className="h-full w-full object-contain"
      />
    );
  }

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="text-sm text-white/60">
        Kjo video hapet në burimin origjinal.
      </p>
      <a
        href={item.videoUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-xl bg-[#D41C3D] px-5 py-3 font-bold"
      >
        Hap videon
      </a>
    </div>
  );
}

function VideoFooter() {
  return (
    <footer className="mt-16 border-t border-white/10 bg-[#101215]">
      <div className="mx-auto grid max-w-[1320px] gap-8 px-5 py-10 sm:grid-cols-2 sm:px-7 lg:grid-cols-3">
        <div>
          <Link href="/" className="text-2xl font-black tracking-tight">
            <TempulliLogo size={32} />
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-6 text-white/45">
            Informohu. Zbulo. Lexo.
            Lajmet dhe videot në një vend.
          </p>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-bold">Eksploro</h3>
          <div className="flex flex-col gap-3 text-sm text-white/55">
            <Link href="/">Kryesore</Link>
            <Link href="/discover?view=feed">Swipe Feed</Link>
            <Link href="/discover?view=grid">Grid</Link>
            <Link href="/video">Video Stories</Link>
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-bold">TEMPULLI VIDEO</h3>
          <p className="text-sm leading-6 text-white/50">
            Shiko videot dhe rrëshqit për të zbuluar
            ngjarjen tjetër.
          </p>
        </div>
      </div>

      <div className="border-t border-white/10 px-5 py-5 text-center text-xs text-white/35">
        © {new Date().getFullYear()} TEMPULLI. Të gjitha të drejtat e rezervuara.
      </div>
    </footer>
  );
}

export default function TempulliVideo() {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("Të gjitha");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const result = await supabase
        .from("video_stories")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(1000);

      if (cancelled) return;

      if (result.error) {
        setError(result.error.message);
      } else {
        const rows = (result.data || []) as Record<string, unknown>[];

        setVideos(
          rows
            .filter((row) => row.is_active !== false)
            .map((row, index) => normalizeVideo(row, index))
            .filter((item): item is VideoItem => item !== null)
        );
      }

      setLoading(false);
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(
    () => category === "Të gjitha"
      ? videos
      : videos.filter((item) => item.category === category),
    [videos, category]
  );

  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / PAGE_SIZE)
  );

  const visibleVideos = filtered.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  useEffect(() => {
    if (!selectedId) return;

    const container = scrollRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              b.intersectionRatio - a.intersectionRatio
          );

        if (visible.length) {
          setActiveId(
            (visible[0].target as HTMLElement).dataset.videoId || null
          );
        }
      },
      {
        root: container,
        threshold: [0.55, 0.75, 0.95],
      }
    );

    Object.values(itemRefs.current).forEach((element) => {
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, [selectedId, filtered]);

  useEffect(() => {
    if (!selectedId) return;

    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSelectedId(null);
      }
    }

    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = oldOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [selectedId]);

  function openVideo(id: string) {
    setSelectedId(id);
    setActiveId(id);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        itemRefs.current[id]?.scrollIntoView({
          block: "start",
          behavior: "instant",
        });
      });
    });
  }

  function goToPage(next: number) {
    setPage(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="min-h-screen bg-[#0B0D0F] text-white">
      <EditorialNav />

      <main className="mx-auto max-w-[1320px] px-4 pb-8 pt-9 sm:px-7">
        <div className="mb-8">
          <div className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#F43F5E]">
            TEMPULLI VIDEO
          </div>

          <h1 className="text-3xl font-black tracking-tight sm:text-5xl">
            Video Stories <span className="text-[#D41C3D]">●</span>
          </h1>

          <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-white/50">
            <span>Të gjitha videot, në një vend. Zbulo, shiko dhe shfleto.</span>
            <a href="https://www.instagram.com/tempullivideo/" target="_blank" rel="noopener noreferrer" className="rounded-full border border-[#D41C3D]/50 px-3 py-0.5 text-sm font-bold text-[#f04b68] hover:bg-[#D41C3D]/10">@tempullivideo</a>
          </p>
        </div>

        <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
          <div className="flex max-w-full gap-2 overflow-x-auto pb-1">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setCategory(item);
                  setPage(1);
                }}
                className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold ${
                  category === item
                    ? "border-[#D41C3D] bg-[#D41C3D]"
                    : "border-white/10 bg-[#202228] text-white/60"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <span className="text-xs text-white/40">
            {filtered.length} video
          </span>
        </div>

        {loading ? (
          <p className="py-24 text-center text-white/50">
            Duke ngarkuar videot...
          </p>
        ) : error ? (
          <p className="py-24 text-center text-red-400">
            Gabim gjatë ngarkimit: {error}
          </p>
        ) : filtered.length === 0 ? (
          <p className="py-24 text-center text-white/50">
            Nuk ka video në këtë kategori.
          </p>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4">
              {visibleVideos.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openVideo(item.id)}
                  className="group min-w-0 text-left"
                >
                  <div className="relative aspect-[9/13] overflow-hidden rounded-xl bg-[#272A30]">
                    {item.thumbnail ? (
                      <img
                        src={item.thumbnail}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xl font-black text-white/20">
                        TEMPULLI.
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                    <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/60 bg-black/60 text-xl">
                      ▶
                    </span>
                  </div>

                  <div className="mt-3 text-[11px] font-bold uppercase text-[#F43F5E]">
                    {item.category}
                  </div>

                  <h2 className="mt-1 line-clamp-3 text-sm font-bold leading-snug sm:text-base">
                    {item.title}
                  </h2>
                </button>
              ))}
            </div>

            {totalPages > 1 && (
              <nav
                aria-label="Faqet e videove"
                className="mt-12 flex flex-wrap justify-center gap-2"
              >
                <button
                  type="button"
                  disabled={page === 1}
                  onClick={() => goToPage(page - 1)}
                  className="rounded-lg border border-white/15 px-4 py-2 disabled:opacity-30"
                >
                  ‹
                </button>

                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1
                ).map((number) => (
                  <button
                    key={number}
                    type="button"
                    onClick={() => goToPage(number)}
                    aria-current={page === number ? "page" : undefined}
                    className={`h-10 min-w-10 rounded-lg border px-3 text-sm font-bold ${
                      page === number
                        ? "border-[#D41C3D] bg-[#D41C3D]"
                        : "border-white/15 hover:bg-white/10"
                    }`}
                  >
                    {number}
                  </button>
                ))}

                <button
                  type="button"
                  disabled={page === totalPages}
                  onClick={() => goToPage(page + 1)}
                  className="rounded-lg border border-white/15 px-4 py-2 disabled:opacity-30"
                >
                  ›
                </button>
              </nav>
            )}
          </>
        )}
      </main>

      <VideoFooter />

      {selectedId && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="TEMPULLI Video Player"
          className="fixed inset-0 z-[9999] bg-[#050506]"
        >
          <button
            type="button"
            onClick={() => {
              setSelectedId(null);
              setActiveId(null);
            }}
            className="fixed left-4 top-4 z-[10001] rounded-full border border-white/20 bg-black/75 px-4 py-3 text-sm font-bold text-white sm:left-7 sm:top-6"
          >
            ✕ Mbyll
          </button>

          <div
            ref={scrollRef}
            className="h-[100dvh] snap-y snap-mandatory overflow-y-auto overscroll-contain scroll-smooth"
            style={{ scrollbarWidth: "none" }}
          >
            {filtered.map((item, index) => (
              <div
                key={item.id}
                data-video-id={item.id}
                ref={(element) => {
                  itemRefs.current[item.id] = element;
                }}
                className="relative flex h-[100dvh] w-full snap-start snap-always items-center justify-center overflow-hidden bg-[#050506]"
              >
                <div className="relative h-full w-full max-w-[520px] bg-black sm:h-[94dvh] sm:overflow-hidden sm:rounded-xl">
                  <VideoEmbed
                    item={item}
                    active={activeId === item.id}
                  />

                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent px-5 pb-8 pt-24">
                    <div className="mb-2 text-xs font-black uppercase tracking-wider text-[#FF607C]">
                      {item.category}
                    </div>

                    <h2 className="max-w-[90%] text-lg font-bold leading-snug">
                      {item.title}
                    </h2>

                    <p className="mt-3 text-xs text-white/60">
                      {index + 1} / {filtered.length} · Rrëshqit për videon tjetër
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}