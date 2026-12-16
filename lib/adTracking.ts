"use client";

import { isBot, whenHuman } from "./humanCheck";
import { useCallback, useEffect, useRef } from "react";
import { supabase } from "./supabase";

/* Matja e reklamave:
   - SHFAQJE ("impression") numerohet vetem kur te pakten 50% e banerit
     eshte ne ekran per 1 sekonde (standardi i industrise per "viewable").
   - Nje shfaqje per baner per faqe; KLIKIMET numerohen kur lexuesi klikon.
   - Lexuesi identifikohet vetem me nje ID te rastesishme anonime (pa te dhena personale). */

const seenThisPage = new Set<string>();

function visitorId(): string | null {
  try {
    let id = localStorage.getItem("tempulli-vid");
    if (!id) {
      id =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) =>
              (Number(c) ^ (Math.random() * 16) >> (Number(c) / 4)).toString(16)
            );
      localStorage.setItem("tempulli-vid", id);
    }
    return id;
  } catch {
    return null;
  }
}

function deviceType() {
  const w = window.innerWidth;
  return w < 768 ? "mobile" : w < 1024 ? "tablet" : "desktop";
}

export function trackAdEvent(bannerId: number, event: "impression" | "click") {
  if (typeof window === "undefined" || !bannerId || isBot()) return;
  // Shfaqjet numerohen vetem per njerez; klikimi vete eshte veprim njeriu
  if (event === "impression") {
    void whenHuman().then((ok) => ok && sendAdEvent(bannerId, event));
    return;
  }
  sendAdEvent(bannerId, event);
}

function sendAdEvent(bannerId: number, event: "impression" | "click") {
  const path = window.location.pathname;
  if (event === "impression") {
    const key = `${bannerId}:${path}`;
    if (seenThisPage.has(key)) return;
    seenThisPage.add(key);
  }
  void supabase
    .rpc("track_ad_event", {
      p_banner_id: bannerId,
      p_event: event,
      p_device: deviceType(),
      p_visitor: visitorId(),
      p_path: path,
    })
    .then(() => undefined, () => undefined);
}

/** Vendose ref-in te elementi i banerit; numeron shfaqjen kur shihet realisht. */
export function useViewableImpression(bannerId: number | null | undefined) {
  const observerRef = useRef<IntersectionObserver | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      observerRef.current?.disconnect();
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    []
  );

  return useCallback(
    (node: Element | null) => {
      observerRef.current?.disconnect();
      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (!node || !bannerId || typeof IntersectionObserver === "undefined") return;

      observerRef.current = new IntersectionObserver(
        (entries) => {
          const visible = entries.some((e) => e.isIntersecting && e.intersectionRatio >= 0.5);
          if (visible && !timerRef.current) {
            timerRef.current = window.setTimeout(() => {
              trackAdEvent(bannerId, "impression");
              observerRef.current?.disconnect();
            }, 1000);
          } else if (!visible && timerRef.current) {
            window.clearTimeout(timerRef.current);
            timerRef.current = null;
          }
        },
        { threshold: [0, 0.5, 1] }
      );
      observerRef.current.observe(node);
    },
    [bannerId]
  );
}
