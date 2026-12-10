"use client";

import { useEffect } from "react";
import { supabase } from "../lib/supabase";

/* Shenon nje 404 ose gabim te faqes ne regjistrin e adminit (SQL 13). */
export default function ErrorLogger({ kind, detail = "" }: { kind: "404" | "gabim"; detail?: string }) {
  useEffect(() => {
    const path = window.location.pathname + window.location.search;
    let ref: string | null = document.referrer || null;
    try {
      if (ref && new URL(ref).host === window.location.host) ref = new URL(ref).pathname;
    } catch {}
    // Robotet dhe testimet e adminit nuk regjistrohen
    if (/bot|crawl|spider|preview|headless/i.test(navigator.userAgent) || (navigator as Navigator & { webdriver?: boolean }).webdriver) return;
    // .then() eshte i domosdoshem: pa te Supabase nuk e dergon kerkesen fare
    supabase.rpc("log_site_error", { p_kind: kind, p_path: path, p_detail: detail, p_referrer: ref }).then(() => {}, () => {});
  }, [kind, detail]);
  return null;
}
