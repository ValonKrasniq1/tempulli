"use client";
/* "● Live" ne meny: del VETEM kur ka nje mesazh LIVE aktiv me link (Admin → LIVE Updates) dhe zhduket vete kur s'ka. */
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function NavLive() {
  const [href, setHref] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    supabase
      .from("live_messages")
      .select("link_url,type")
      .eq("is_active", true)
      .ilike("type", "live")
      .not("link_url", "is", null)
      .order("sort_order", { ascending: true })
      .limit(1)
      .then(({ data }) => {
        const u = ((data as { link_url: string | null }[]) || [])[0]?.link_url || "";
        if (alive && /^(\/|https:\/\/)/.test(u)) setHref(u);
      });
    return () => {
      alive = false;
    };
  }, []);
  if (!href) return null;
  const ext = href.startsWith("https://");
  return (
    <a href={href} {...(ext ? { target: "_blank", rel: "noopener" } : {})} className="inline-flex shrink-0 items-center gap-1.5 font-extrabold text-[#f04b68] hover:text-white">
      <span className="tp-live-dot" aria-hidden="true" style={{ width: 8, height: 8 }} />
      Live
    </a>
  );
}
