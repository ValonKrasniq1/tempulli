"use client";

import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { supabase } from "../lib/supabase";
import { trackAdEvent, useViewableImpression } from "../lib/adTracking";

type Ad = {
  id: number;
  title: string;
  position: string;
  image_url: string | null;
  mobile_image_url?: string | null;
  link_url: string | null;
  is_active: boolean;
  is_exclusive?: boolean | null;
  duration_seconds?: number | null;
  sort_order?: number | null;
  desktop_height: number | null;
  mobile_height: number | null;
  start_date?: string | null;
  end_date?: string | null;
};

type Props = {
  position: string;
  height?: string;
  label?: string;
  fixedHeight?: boolean;
  /** Shows the image at its natural proportions (no empty bars). */
  autoHeight?: boolean;
  /** Puts the "REKLAMË" label as a small badge on the ad instead of above it. */
  labelInside?: boolean;
  /** Desktop: fills the parent's height exactly (image covers the box). Mobile: natural proportions. */
  fill?: boolean;
  /** Shfaqet kur pozicioni s'ka asnje baner aktiv (p.sh. "Më shumë se lajme"). */
  fallback?: React.ReactNode;
};

function inDateRange(ad: Ad, now: number) {
  if (ad.start_date && new Date(ad.start_date).getTime() > now) return false;
  if (ad.end_date && new Date(ad.end_date).getTime() <= now) return false;
  return true;
}

function safeUrl(value: string | null) {
  if (!value) return null;
  if (/^tel:\+?[0-9]{6,15}$/.test(value)) return value;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

export default function AdSlot({
  position,
  height = "300px",
  label = "REKLAMË",
  fixedHeight = false,
  autoHeight = false,
  labelInside = false,
  fill = false,
  fallback = null,
}: Props) {
  const [ads, setAds] = useState<Ad[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [index, setIndex] = useState(0);

  /* Merr te gjitha banerat aktive te pozicionit (databaza i fsheh te skaduarat). */
  useEffect(() => {
    let active = true;
    setAds([]);
    setIndex(0);

    supabase
      .from("ad_banners")
      .select("*")
      .eq("position", position)
      .eq("is_active", true)
      .then(({ data, error }) => {
        if (!active) return;
        setLoaded(true);
        if (error) {
          console.error("AdSlot:", error);
          return;
        }
        const now = Date.now();
        const list = ((data as Ad[]) || []).filter((ad) => ad.image_url && inDateRange(ad, now));
        const exclusive = list.find((ad) => ad.is_exclusive);
        const ordered = exclusive
          ? [exclusive]
          : list.sort(
              (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0) || b.id - a.id
            );
        // Rotacioni fillon nga nje baner i rastesishem, qe te gjithe sponsoret te kene shanse te barabarta
        setIndex(ordered.length > 1 ? Math.floor(Math.random() * ordered.length) : 0);
        setAds(ordered);
      });

    return () => {
      active = false;
    };
  }, [position]);

  const ad = ads.length ? ads[index % ads.length] : null;

  /* Rotacioni: kur ka disa banera, nderrohen sipas kohes se caktuar (min 5s). */
  useEffect(() => {
    if (ads.length < 2 || !ad) return;
    const seconds = Math.max(5, ad.duration_seconds || 10);
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % ads.length), seconds * 1000);
    return () => window.clearTimeout(timer);
  }, [ads, ad, index]);

  const impressionRef = useViewableImpression(ad?.id);
  const safeLink = useMemo(() => safeUrl(ad?.link_url ?? null), [ad]);

  if (!ad || !ad.image_url) return loaded && fallback ? <>{fallback}</> : null;

  const isBillboard = position === "billboard";
  const isSticky = position === "sticky-mobile";

  const desktopHeight = isBillboard
    ? "150px"
    : fixedHeight
      ? height
      : ad.desktop_height && ad.desktop_height > 0
        ? `${ad.desktop_height}px`
        : height;

  const mobileHeight =
    isBillboard || fixedHeight
      ? desktopHeight
      : ad.mobile_height && ad.mobile_height > 0
        ? `${ad.mobile_height}px`
        : desktopHeight;

  const adStyle = {
    "--ad-desktop-height": desktopHeight,
    "--ad-mobile-height": mobileHeight,
  } as CSSProperties;

  const natural = (autoHeight || fill) && !isSticky;

  const img = (
    <img
      key={ad.id}
      src={ad.image_url}
      alt={ad.title || "Reklamë"}
      loading={isBillboard ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
      className={`animate-[tpAdFade_.5s_ease] ${
        fill && !isSticky
          ? "block h-auto w-full lg:h-full lg:object-cover"
          : autoHeight && !isSticky
            ? "block h-auto w-full"
            : "block h-full w-full object-contain"
      }`}
    />
  );

  // Ne telefon (< 768px) shfaqet fotoja e telefonit, nese baneri e ka.
  const image =
    ad.mobile_image_url && !isSticky ? (
      <picture key={`p-${ad.id}`} className="contents">
        <source media="(max-width: 767px)" srcSet={ad.mobile_image_url} />
        {img}
      </picture>
    ) : (
      img
    );

  return (
    <div
      aria-label={label}
      className={
        isSticky
          ? "tp-sticky-ad fixed inset-x-0 bottom-0 z-[80] block w-full border-t border-white/10 bg-[#0B0D0F] shadow-lg md:hidden"
          : fill
            ? "w-full min-w-0 lg:h-full"
            : "w-full min-w-0"
      }
    >
      {false && !isSticky && !labelInside && (
        <div className="mb-1.5 flex items-center justify-center gap-2">
          <span className="h-px w-6 bg-white/15" />
          <span className="text-[8px] font-semibold uppercase tracking-[0.2em] text-white/40">
            {label}
          </span>
          <span className="h-px w-6 bg-white/15" />
        </div>
      )}

      <div
        ref={impressionRef}
        style={natural ? undefined : adStyle}
        className={`relative w-full overflow-hidden bg-black/20 ${
          fill && !isSticky
            ? "lg:h-full"
            : autoHeight && !isSticky
              ? ""
              : "h-[var(--ad-mobile-height)] md:h-[var(--ad-desktop-height)]"
        } ${isSticky ? "" : "rounded-lg border border-white/10"}`}
      >
        {false && labelInside && !isSticky && (
          <span className="pointer-events-none absolute left-2 top-2 z-10 rounded bg-black/55 px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-[0.18em] text-white/80">
            {label}
          </span>
        )}

        {ads.length > 1 && (
          <span className="pointer-events-none absolute bottom-2 right-2 z-10 flex gap-1">
            {ads.map((a, i) => (
              <span
                key={a.id}
                className={`h-1.5 rounded-full transition-all ${
                  i === index % ads.length ? "w-4 bg-white" : "w-1.5 bg-white/50"
                }`}
              />
            ))}
          </span>
        )}

        {safeLink ? (
          <a
            href={safeLink}
            target="_blank"
            rel="noopener noreferrer sponsored"
            aria-label={ad.title || "Hap reklamën"}
            onClick={() => trackAdEvent(ad.id, "click")}
            className="block h-full w-full"
          >
            {image}
          </a>
        ) : (
          image
        )}
      </div>
    </div>
  );
}
