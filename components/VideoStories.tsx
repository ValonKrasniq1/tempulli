"use client";

/* TEMPULLI – Video te shkurtra (faqja kryesore)
   - Karta vertikale si Reels/TikTok, me preview pa ze kur kalon miun.
   - Klikimi hap nje shikues ne ekran te plote: video vertikale (Shorts) del vertikale,
     video e zakonshme del 16:9. Kalon te tjetra me shigjeta, me rreshqitje lart/poshte ne telefon
     ose me tastet ← → ↑ ↓. Esc e mbyll. */

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";

type VideoStory = {
  id: number;
  title: string;
  category: string | null;
  youtube_url: string;
  thumbnail_url: string | null;
  duration: string | null;
  sort_order: number;
  is_active: boolean;
};

type Settings = { is_enabled: boolean; title: string; show_count: number };

function getYoutubeId(input: string) {
  let source = (input || "").trim();
  if (source.includes("<iframe")) source = source.match(/src=["']([^"']+)["']/)?.[1] || "";
  try {
    const url = new URL(source);
    const host = url.hostname.toLowerCase();
    let id = "";
    if (host === "youtu.be") id = url.pathname.split("/")[1] || "";
    else if (/(^|\.)youtube(-nocookie)?\.com$/.test(host))
      id = url.searchParams.get("v") || url.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] || "";
    return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : "";
  } catch {
    return "";
  }
}

const isVertical = (v: VideoStory) => /\/shorts\//i.test(v.youtube_url);

const thumbOf = (v: VideoStory) => {
  const id = getYoutubeId(v.youtube_url);
  return v.thumbnail_url || (id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : "");
};

function categoryColor(category: string | null) {
  const v = (category || "").toLowerCase();
  if (v.includes("tech") || v.includes("teknologji") || v.includes("auto")) return "#46de88";
  if (v.includes("sport")) return "#60a5fa";
  if (v.includes("ekonomi")) return "#fbbf24";
  if (v.includes("kultur") || v.includes("magazina")) return "#c084fc";
  return "#ff5570";
}

const Play = ({ className = "h-5 w-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M8 5.5v13l11-6.5L8 5.5Z" />
  </svg>
);

const Chevron = ({ dir, className = "h-5 w-5" }: { dir: "left" | "right" | "up" | "down"; className?: string }) => {
  const d = { left: "m15 6-6 6 6 6", right: "m9 6 6 6-6 6", up: "m6 15 6-6 6 6", down: "m6 9 6 6 6-6" }[dir];
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={d} />
    </svg>
  );
};

export default function VideoStories() {
  const [videos, setVideos] = useState<VideoStory[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);
  const [copied, setCopied] = useState(false);

  const rowRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  /* Te dhenat */
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data: s, error } = await supabase.from("video_story_settings").select("is_enabled,title,show_count").limit(1).single();
        if (!active || error || !s?.is_enabled) return;
        setSettings(s);
        const { data } = await supabase
          .from("video_stories")
          .select("*")
          .eq("is_active", true)
          .order("created_at", { ascending: false })
          .limit(s.show_count || 8);
        if (active) setVideos((data || []) as VideoStory[]);
      } catch {}
    })();
    return () => {
      active = false;
    };
  }, []);

  /* Shigjetat e karuselit */
  const updateArrows = useCallback(() => {
    const el = rowRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = rowRef.current;
    if (!el) return;
    updateArrows();
    el.addEventListener("scroll", updateArrows, { passive: true });
    const ro = new ResizeObserver(updateArrows);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", updateArrows);
      ro.disconnect();
    };
  }, [videos, updateArrows]);

  const scrollRow = (dir: 1 | -1) => {
    const el = rowRef.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };

  /* Preview pa ze (vetem me mi, pas 450ms) */
  const startHover = (id: number) => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setHovered(id), 450);
  };
  const stopHover = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = null;
    setHovered(null);
  };

  /* Shikuesi */
  const close = useCallback(() => setOpenIndex(null), []);
  const go = useCallback(
    (dir: 1 | -1) => setOpenIndex((i) => (i === null ? i : Math.min(videos.length - 1, Math.max(0, i + dir)))),
    [videos.length]
  );

  useEffect(() => {
    if (openIndex === null) return;
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        go(1);
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        go(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = old;
      if (dialog?.open) dialog.close();
    };
  }, [openIndex === null, go]); // eslint-disable-line react-hooks/exhaustive-deps

  async function share(v: VideoStory) {
    const url = `https://www.youtube.com/watch?v=${getYoutubeId(v.youtube_url)}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: v.title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  }

  if (!settings || videos.length === 0) return null;

  const current = openIndex !== null ? videos[openIndex] : null;
  const currentId = current ? getYoutubeId(current.youtube_url) : "";
  const vertical = current ? isVertical(current) : false;

  return (
    <>
      <section className="w-full min-w-0">
        {/* Koka */}
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2.5 text-2xl font-bold text-[#f04b68] sm:text-3xl">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-7 w-7 shrink-0 sm:h-8 sm:w-8" fill="currentColor">
                <path d="M17.77 10.32l-1.2-.5L18 9.06a3.74 3.74 0 0 0-3.5-6.62L6 6.94a3.74 3.74 0 0 0 .23 6.74l1.2.49L6 14.93a3.75 3.75 0 0 0 3.5 6.63l8.5-4.5a3.74 3.74 0 0 0-.23-6.74zM10 14.65v-5.3L15 12l-5 2.65z" />
              </svg>
              {settings.title || "Video të shkurtra"}
            </h2>
            <p className="mt-1 text-sm text-white/55">Lajmet e ditës në pak sekonda.</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link href="/video" className="mr-1 hidden text-sm font-semibold text-white/80 transition-colors hover:text-[#f04b68] sm:inline">
              Shiko të gjitha →
            </Link>
            <button type="button" aria-label="Videot e mëparshme" disabled={!canLeft} onClick={() => scrollRow(-1)} className="tp-vid-arrow flex h-11 w-11 items-center justify-center rounded-full transition">
              <Chevron dir="left" />
            </button>
            <button type="button" aria-label="Videot e radhës" disabled={!canRight} onClick={() => scrollRow(1)} className="tp-vid-arrow flex h-11 w-11 items-center justify-center rounded-full transition">
              <Chevron dir="right" />
            </button>
          </div>
        </div>

        {/* Karuseli */}
        <div
          ref={rowRef}
          className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:gap-4 sm:px-0 [&::-webkit-scrollbar]:hidden"
          onMouseLeave={stopHover}
        >
          {videos.map((v, i) => {
            const id = getYoutubeId(v.youtube_url);
            const thumb = thumbOf(v);
            const playing = hovered === v.id && !!id && openIndex === null;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => {
                  stopHover();
                  setOpenIndex(i);
                }}
                onPointerEnter={(e) => e.pointerType === "mouse" && startHover(v.id)}
                onPointerLeave={stopHover}
                aria-label={`Shiko videon: ${v.title}`}
                className="group relative aspect-[9/16] w-[46%] shrink-0 snap-start overflow-hidden rounded-2xl text-left outline-none ring-[#D41C3D] focus-visible:ring-2 sm:w-[200px] lg:w-[calc((100%-4*16px)/5)]"
                style={{ background: "#1b1e24", color: "#fff" }}
              >
                {thumb && (
                  <img src={thumb} alt="" loading="lazy" decoding="async" draggable={false} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                )}

                {playing && (
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&controls=0&playsinline=1&rel=0&loop=1&playlist=${id}&disablekb=1&fs=0&modestbranding=1`}
                    title=""
                    tabIndex={-1}
                    aria-hidden="true"
                    allow="autoplay; encrypted-media"
                    className="pointer-events-none absolute left-1/2 top-1/2 h-full w-[316%] -translate-x-1/2 -translate-y-1/2 border-0"
                    style={isVertical(v) ? { width: "100%" } : undefined}
                  />
                )}

                {/* Errësim per tekstin */}
                <span className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,.92) 0%, rgba(0,0,0,.35) 38%, rgba(0,0,0,0) 60%)" }} />

                {/* Kohezgjatja */}
                {v.duration && (
                  <span className="absolute right-2.5 top-2.5 rounded-md px-2 py-1 text-[11px] font-bold" style={{ background: "rgba(0,0,0,.65)", color: "#fff" }}>
                    {v.duration}
                  </span>
                )}

                {/* Play */}
                <span
                  className={`absolute left-1/2 top-[42%] flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition duration-300 ${playing ? "scale-75 opacity-0" : "group-hover:scale-110"}`}
                  style={{ background: "rgba(212,28,61,.92)", color: "#fff", boxShadow: "0 8px 30px rgba(212,28,61,.45)" }}
                >
                  <Play className="ml-1 h-6 w-6" />
                </span>

                {/* Teksti */}
                <span className="absolute inset-x-0 bottom-0 p-3.5">
                  <span className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-wider" style={{ color: categoryColor(v.category) }}>
                    {v.category || "Video"}
                  </span>
                  <span className="line-clamp-3 block text-[14px] font-extrabold leading-snug" style={{ color: "#fff" }}>
                    {v.title}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <Link href="/video" className="mt-4 block text-center text-sm font-semibold text-white/80 sm:hidden">
          Shiko të gjitha videot →
        </Link>
      </section>

      {/* SHIKUESI NE EKRAN TE PLOTE */}
      {current && (
        <dialog
          ref={dialogRef}
          aria-label={current.title}
          onCancel={(e) => {
            e.preventDefault();
            close();
          }}
          onClick={(e) => e.target === e.currentTarget && close()}
          onTouchStart={(e) => (touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
          onTouchEnd={(e) => {
            const s = touchStart.current;
            touchStart.current = null;
            if (!s) return;
            const dx = e.changedTouches[0].clientX - s.x;
            const dy = e.changedTouches[0].clientY - s.y;
            if (Math.abs(dy) > 70 && Math.abs(dy) > Math.abs(dx)) go(dy < 0 ? 1 : -1);
            else if (Math.abs(dx) > 70) go(dx < 0 ? 1 : -1);
          }}
          className="m-0 h-[100dvh] max-h-none w-screen max-w-none overflow-hidden border-0 p-0 backdrop:bg-black/90"
          style={{ background: "rgba(8,9,11,.96)", color: "#fff" }}
        >
          <div className="flex h-full w-full flex-col items-center justify-center px-3 py-14 sm:px-20">
            {/* Lart: numeruesi + mbyll */}
            <div className="absolute inset-x-0 top-0 flex items-center justify-between px-4 py-3 sm:px-6">
              <span className="flex items-center gap-2 text-xs font-extrabold tracking-widest">
                <span className="h-2 w-2 rounded-full" style={{ background: "#D41C3D" }} />
                TEMPULLI VIDEO
                <span className="ml-2 font-semibold tracking-normal" style={{ color: "rgba(255,255,255,.55)" }}>
                  {openIndex! + 1} / {videos.length}
                </span>
              </span>
              <button type="button" autoFocus onClick={close} aria-label="Mbyll" className="flex h-10 w-10 items-center justify-center rounded-full text-2xl transition hover:bg-white/20" style={{ background: "rgba(255,255,255,.1)", color: "#fff" }}>
                ×
              </button>
            </div>

            {/* Videoja */}
            <div
              className={`relative overflow-hidden rounded-2xl bg-black shadow-2xl ${vertical ? "aspect-[9/16] h-full max-h-[calc(100dvh-170px)] max-w-full" : "aspect-video w-full max-w-[1100px]"}`}
            >
              {currentId ? (
                <iframe
                  key={current.id}
                  src={`https://www.youtube-nocookie.com/embed/${currentId}?autoplay=1&rel=0&playsinline=1&modestbranding=1`}
                  title={current.title}
                  className="absolute inset-0 h-full w-full border-0"
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              ) : (
                <div className="flex h-full items-center justify-center p-6 text-center text-sm" style={{ color: "rgba(255,255,255,.6)" }}>
                  Linku i videos nuk është valid.
                </div>
              )}
            </div>

            {/* Poshte: titulli + shperndaj */}
            <div className={`mt-4 flex w-full items-start justify-between gap-4 ${vertical ? "max-w-[460px]" : "max-w-[1100px]"}`}>
              <div className="min-w-0">
                <p className="text-[11px] font-extrabold uppercase tracking-wider" style={{ color: categoryColor(current.category) }}>
                  {current.category || "Video"}
                  {current.duration ? <span style={{ color: "rgba(255,255,255,.5)" }}> · {current.duration}</span> : null}
                </p>
                <h3 className="mt-1 line-clamp-2 text-lg font-extrabold leading-snug sm:text-xl" style={{ color: "#fff" }}>
                  {current.title}
                </h3>
              </div>
              <button type="button" onClick={() => share(current)} className="shrink-0 rounded-full px-4 py-2 text-sm font-bold transition hover:opacity-90" style={{ background: "rgba(255,255,255,.12)", color: "#fff" }}>
                {copied ? "U kopjua ✓" : "Shpërndaje"}
              </button>
            </div>

            {/* Para / pas */}
            <button type="button" aria-label="Videoja e mëparshme" disabled={openIndex === 0} onClick={() => go(-1)} className="absolute left-4 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full transition hover:bg-[#D41C3D] disabled:opacity-20 disabled:hover:bg-white/10 sm:flex" style={{ background: "rgba(255,255,255,.1)", color: "#fff" }}>
              <Chevron dir="left" className="h-6 w-6" />
            </button>
            <button type="button" aria-label="Videoja e radhës" disabled={openIndex === videos.length - 1} onClick={() => go(1)} className="absolute right-4 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full transition hover:bg-[#D41C3D] disabled:opacity-20 disabled:hover:bg-white/10 sm:flex" style={{ background: "rgba(255,255,255,.1)", color: "#fff" }}>
              <Chevron dir="right" className="h-6 w-6" />
            </button>

            {/* Ndihme ne telefon */}
            <p className="absolute bottom-3 text-[11px] sm:hidden" style={{ color: "rgba(255,255,255,.45)" }}>
              Rrëshqit lart për videon e radhës
            </p>
          </div>
        </dialog>
      )}
    </>
  );
}
