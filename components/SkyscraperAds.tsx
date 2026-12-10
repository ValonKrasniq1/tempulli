"use client";

import { useEffect, useRef, useState } from "react";
import { useActiveBanner, safeBannerLink, type ActiveBanner } from "../lib/useActiveBanner";
import { trackAdEvent, useViewableImpression } from "../lib/adTracking";

/* Banerat vertikale majtas/djathtas (si "skin").
   Shfaqen vetem ne ekrane te gjera (>= 1700px), ku ka vend jashte faqes 1280px. */

/* Fillon poshte menyse/shiritit LIVE dhe, kur lexuesi leviz poshte, ngjitet 24px nga lart.
   Kur afrohet footeri, baneri ndalet 32px mbi te dhe ngjitet lart bashke me faqen (nuk e prek footerin). */
const START_TOP = 210;
const STICKY_TOP = 24;
const FOOTER_GAP = 32;

function useTopOffset(ref: React.RefObject<HTMLElement | null>) {
  const [top, setTop] = useState(START_TOP);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      let next = Math.max(STICKY_TOP, START_TOP - window.scrollY);
      const footer = document.querySelector<HTMLElement>("[data-site-footer]") || document.querySelector<HTMLElement>("footer");
      const height = ref.current?.offsetHeight || 0;
      if (footer && height) {
        const limit = footer.getBoundingClientRect().top - FOOTER_GAP - height;
        if (next > limit) next = limit;
      }
      setTop(Math.round(next));
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    // kur imazhi i banerit ngarkohet, lartesia ndryshon
    const ro = typeof ResizeObserver !== "undefined" && ref.current ? new ResizeObserver(onScroll) : null;
    if (ro && ref.current) ro.observe(ref.current);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      ro?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [ref]);
  return top;
}

function Side({ banner, side }: { banner: ActiveBanner | null; side: "left" | "right" }) {
  const ref = useViewableImpression(banner?.id);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const top = useTopOffset(boxRef);
  if (!banner?.image_url) return null;
  const link = safeBannerLink(banner.link_url);

  const img = (
    <img
      key={banner.id}
      src={banner.image_url}
      alt={banner.title || "Reklamë"}
      className="block h-auto w-full animate-[tpAdFade_.5s_ease] object-contain"
      style={{ maxHeight: `calc(100vh - ${START_TOP + 40}px)` }}
      decoding="async"
      draggable={false}
    />
  );

  return (
    <aside
      ref={ref}
      aria-label="Reklamë"
      style={{ top }}
      className={`fixed z-30 hidden w-[calc((100vw-1280px)/2-40px)] max-w-[320px] min-[1700px]:block ${
        side === "left" ? "left-6" : "right-6"
      }`}
    >
      <div ref={boxRef}>
      {link ? (
        <a href={link} target="_blank" rel="noopener noreferrer sponsored" className="block" onClick={() => trackAdEvent(banner.id, "click")}>
          {img}
        </a>
      ) : (
        img
      )}
      </div>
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
