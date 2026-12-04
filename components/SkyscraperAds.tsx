"use client";

import { useActiveBanner, safeBannerLink, type ActiveBanner } from "../lib/useActiveBanner";
import { trackAdEvent, useViewableImpression } from "../lib/adTracking";

/* Banerat vertikale majtas/djathtas (si "skin").
   Shfaqen vetem ne ekrane te gjera (>= 1700px), ku ka vend jashte faqes 1280px. */

function Side({ banner, side }: { banner: ActiveBanner | null; side: "left" | "right" }) {
  const ref = useViewableImpression(banner?.id);
  if (!banner?.image_url) return null;
  const link = safeBannerLink(banner.link_url);

  const img = (
    <img
      src={banner.image_url}
      alt={banner.title || "Reklamë"}
      className="block h-auto max-h-[calc(100vh-140px)] w-full object-contain"
      loading="lazy"
      decoding="async"
      draggable={false}
    />
  );

  return (
    <aside
      ref={ref}
      aria-label="Reklamë"
      className={`fixed top-28 z-30 hidden w-[calc((100vw-1280px)/2-48px)] max-w-[300px] min-[1700px]:block ${
        side === "left" ? "left-6" : "right-6"
      }`}
    >
      <p className="mb-1.5 text-center text-[8px] font-semibold uppercase tracking-[0.2em] text-white/40">
        Reklamë
      </p>
      {link ? (
        <a href={link} target="_blank" rel="noopener noreferrer sponsored" className="block" onClick={() => trackAdEvent(banner.id, "click")}>
          {img}
        </a>
      ) : (
        img
      )}
    </aside>
  );
}

export default function SkyscraperAds() {
  const left = useActiveBanner("skin-left");
  const right = useActiveBanner("skin-right");

  return (
    <>
      <Side banner={left} side="left" />
      <Side banner={right} side="right" />
    </>
  );
}
