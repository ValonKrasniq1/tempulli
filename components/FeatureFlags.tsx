"use client";
/* Kur admini fik Punën ose Shit–Bli: <html data-jobs="off"> / <html data-market="off">
   fshehin te gjitha linqet e tyre ne gjithe faqen (CSS ne globals.css). */
import { useEffect } from "react";
import { supabase } from "../lib/supabase";

const KEY = "tp-flags";

export default function FeatureFlags() {
  // Pas deploy-it te ri: kur nje pjese e vjeter e faqes (chunk) s'gjendet, rifreskohet faqja vete nje here
  useEffect(() => {
    const isChunk = (m: string) => /ChunkLoadError|Loading chunk|Failed to load chunk|dynamically imported module/i.test(m);
    const reloadOnce = (m: string) => {
      if (!isChunk(m)) return;
      try {
        const last = Number(sessionStorage.getItem("tp-chunk-reload") || 0);
        if (Date.now() - last < 30000) return;
        sessionStorage.setItem("tp-chunk-reload", String(Date.now()));
      } catch {}
      window.location.reload();
    };
    const onErr = (e: ErrorEvent) => reloadOnce(`${e.message} ${e.error?.name || ""}`);
    const onRej = (e: PromiseRejectionEvent) => reloadOnce(`${(e.reason as Error)?.name || ""} ${(e.reason as Error)?.message || e.reason}`);
    window.addEventListener("error", onErr);
    window.addEventListener("unhandledrejection", onRej);
    return () => {
      window.removeEventListener("error", onErr);
      window.removeEventListener("unhandledrejection", onRej);
    };
  }, []);

  useEffect(() => {
    const apply = (f: { jobs: string; market: string }) => {
      document.documentElement.dataset.jobs = f.jobs;
      document.documentElement.dataset.market = f.market;
    };
    try {
      const c = JSON.parse(sessionStorage.getItem(KEY) || "null") as { f: { jobs: string; market: string }; t: number } | null;
      if (c && Date.now() - c.t < 10 * 60e3) return apply(c.f);
    } catch {}
    supabase
      .from("site_settings")
      .select("key,value")
      .in("key", ["jobs", "market"])
      .then(({ data }) => {
        const rows = (data as { key: string; value: string | null }[] | null) || [];
        const off = (k: string) => rows.find((x) => x.key === k)?.value === "off";
        const f = { jobs: off("jobs") ? "off" : "on", market: off("market") ? "off" : "on" };
        try {
          sessionStorage.setItem(KEY, JSON.stringify({ f, t: Date.now() }));
        } catch {}
        apply(f);
      });
  }, []);
  return null;
}
