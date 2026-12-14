"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export type Episode = {
  key: string;
  title: string;
  href: string;
  img: string | null;
  duration: string | null;
  video: boolean;
};

function youtubeId(url: string): string | null {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");
    if (host === "youtu.be") return u.pathname.split("/")[1] || null;
    if (/(^|\.)youtube(-nocookie)?\.com$/.test(host)) {
      if (u.pathname === "/watch") return u.searchParams.get("v");
      const p = u.pathname.split("/").filter(Boolean);
      if (["shorts", "embed", "live"].includes(p[0])) return p[1] || null;
    }
  } catch {}
  return null;
}

function lockScroll() {
  const b = document.body;
  const old = b.style.overflow;
  b.style.overflow = "hidden";
  return () => { b.style.overflow = old; };
}

/* Episodet e programit: lajmet hapen si artikuj, videot ne player-in e Tempullit (si te /video), jo ne YouTube */
export default function ProgramEpisodes({ episodes, color, label }: { episodes: Episode[]; color: string; label: string }) {
  const videos = episodes.filter((e) => e.video);
  const [open, setOpen] = useState<string | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const items = useRef<Record<string, HTMLDivElement | null>>({});

  function openVideo(key: string) {
    setOpen(key);
    setActive(key);
    requestAnimationFrame(() => requestAnimationFrame(() => items.current[key]?.scrollIntoView({ block: "start", behavior: "instant" as ScrollBehavior })));
  }
  function close() {
    setOpen(null);
    setActive(null);
  }

  useEffect(() => {
    if (!open) return;
    const unlock = lockScroll();
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", key);
    const root = scrollRef.current;
    const io = root
      ? new IntersectionObserver(
          (entries) => {
            const v = entries.filter((x) => x.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
            if (v.length) setActive((v[0].target as HTMLElement).dataset.key || null);
          },
          { root, threshold: [0.55, 0.75, 0.95] }
        )
      : null;
    Object.values(items.current).forEach((el) => el && io?.observe(el));
    return () => {
      unlock();
      window.removeEventListener("keydown", key);
      io?.disconnect();
    };
  }, [open]);

  return (
    <>
      <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-7 lg:grid-cols-4">
        {episodes.map((e) => {
          const card = (
            <>
              <span className="relative block aspect-video overflow-hidden rounded-lg bg-white/5">
                {e.img && <img src={e.img} alt="" loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />}
                {e.video && (
                  <span className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition group-hover:bg-[#D41C3D]">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" /></svg>
                  </span>
                )}
                {e.duration && <span className="absolute bottom-1.5 right-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[11px] font-bold text-white">{e.duration}</span>}
              </span>
              <span className="mt-2.5 block text-left text-[13px] font-bold uppercase leading-snug group-hover:underline" style={{ color }}>{e.title}</span>
            </>
          );
          return e.video ? (
            <button key={e.key} type="button" onClick={() => openVideo(e.key)} className="group block w-full">{card}</button>
          ) : (
            <Link key={e.key} href={e.href} className="group block">{card}</Link>
          );
        })}
      </div>

      {open && (
        <div role="dialog" aria-modal="true" aria-label={`${label} – video`} className="fixed inset-0 z-[9999] bg-[#050506] text-white">
          <button type="button" onClick={close} className="fixed left-4 top-4 z-[10001] rounded-full border border-white/20 bg-black/75 px-4 py-3 text-sm font-bold text-white sm:left-7 sm:top-6">
            ✕ Mbyll
          </button>
          <div ref={scrollRef} className="h-[100dvh] snap-y snap-mandatory overflow-y-auto overscroll-contain" style={{ scrollbarWidth: "none" }}>
            {videos.map((v, i) => {
              const id = youtubeId(v.href);
              const on = active === v.key;
              return (
                <div key={v.key} data-key={v.key} ref={(el) => { items.current[v.key] = el; }} className="relative flex h-[100dvh] w-full snap-start snap-always items-center justify-center overflow-hidden">
                  <div className="relative h-full w-full max-w-[520px] bg-black sm:h-[94dvh] sm:overflow-hidden sm:rounded-xl">
                    {on && id ? (
                      <iframe
                        key={v.key}
                        title={v.title}
                        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0&modestbranding=1`}
                        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                        allowFullScreen
                        className="h-full w-full border-0"
                      />
                    ) : (
                      <div className="relative h-full w-full">
                        {v.img && <img src={v.img} alt="" className="h-full w-full object-contain" />}
                        <span className="absolute inset-0 flex items-center justify-center bg-black/25">
                          <span className="rounded-full border border-white/50 bg-black/60 px-5 py-4 text-2xl">▶</span>
                        </span>
                      </div>
                    )}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent px-5 pb-8 pt-24">
                      <div className="mb-2 text-xs font-black uppercase tracking-wider" style={{ color }}>{label}</div>
                      <h2 className="max-w-[90%] text-lg font-bold leading-snug">{v.title}</h2>
                      <p className="mt-3 text-xs text-white/60">{i + 1} / {videos.length}{videos.length > 1 ? " · Rrëshqit për videon tjetër" : ""}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
