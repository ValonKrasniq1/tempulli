"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";

/* Shiriti poshte menyse: LIVE Updates (nga admin) + Breaking News.
   - LIVE Updates: mesazhet aktive nga Admin -> LIVE Updates
   - Breaking: Admin -> Breaking News (Automatic = lajmet "breaking" ose 5 te fundit; Manual = teksti yt; Off = fshehur) */

type Item = {
  key: string;
  label: string;
  color: string;
  pulse: boolean;
  text: string;
  href: string | null;
  external: boolean;
  seconds: number | null; // null = statik
};

const TYPE_STYLE: Record<string, { label: string; color: string; pulse: boolean }> = {
  LIVE: { label: "LIVE", color: "#D41C3D", pulse: true },
  "LAJM EKSKLUZIV": { label: "EKSKLUZIVE", color: "#D41C3D", pulse: false },
  SPORT: { label: "SPORT", color: "#15803d", pulse: false },
  EVENT: { label: "EVENT", color: "#2563eb", pulse: false },
  NJOFTIM: { label: "NJOFTIM", color: "#4b5563", pulse: false },
  MARKETING: { label: "PROMO", color: "#b45309", pulse: false },
};

function cleanLink(value: string | null) {
  if (!value) return { href: null, external: false };
  if (value.startsWith("/")) return { href: value, external: false };
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return { href: null, external: false };
    const internal = /(^|\.)tempulli\.info$/.test(url.hostname);
    return { href: internal ? url.pathname + url.search : url.href, external: !internal };
  } catch {
    return { href: null, external: false };
  }
}

export default function NewsTicker() {
  const [items, setItems] = useState<Item[]>([]);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [touchX, setTouchX] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      const list: Item[] = [];

      // 1) LIVE Updates
      const live = await supabase
        .from("live_messages")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });

      for (const m of (live.data as Array<Record<string, unknown>>) || []) {
        // Shiriti eshte vetem per lajme (LIVE, Breaking, Ekskluzive...), jo per promovime
        if (String(m.type || "") === "MARKETING") continue;
        const style = TYPE_STYLE[String(m.type || "LIVE")] || TYPE_STYLE.LIVE;
        const link = cleanLink((m.link_url as string) || null);
        list.push({
          key: `live-${m.id}`,
          ...style,
          text: String(m.message || ""),
          href: link.href,
          external: link.external,
          seconds: Number(m.duration_seconds) || 10,
        });
      }

      // 2) Breaking News
      const settingsRes = await supabase.from("breaking_settings").select("*").limit(1).maybeSingle();
      const s = settingsRes.data as
        | { mode: string; manual_title: string | null; manual_link: string | null; duration_seconds: number | null; is_active: boolean }
        | null;

      if (s && s.mode !== "off" && s.is_active !== false) {
        const seconds = s.duration_seconds && s.duration_seconds > 0 ? s.duration_seconds : null;

        if (s.mode === "manual" && s.manual_title) {
          const link = cleanLink(s.manual_link);
          list.push({ key: "breaking-manual", label: "BREAKING", color: "#D41C3D", pulse: true, text: s.manual_title, href: link.href, external: link.external, seconds });
        } else if (s.mode === "automatic") {
          const breaking = await supabase
            .from("posts")
            .select("id,title,slug")
            .eq("status", "published")
            .eq("is_breaking", true)
            .order("created_at", { ascending: false })
            .limit(5);
          const isBreaking = !!breaking.data?.length;
          const posts = isBreaking
            ? breaking.data!
            : (
                await supabase
                  .from("posts")
                  .select("id,title,slug")
                  .eq("status", "published")
                  .order("created_at", { ascending: false })
                  .limit(5)
              ).data || [];
          for (const p of posts) {
            list.push({
              key: `post-${p.id}`,
              label: isBreaking ? "BREAKING" : "TË FUNDIT",
              color: isBreaking ? "#D41C3D" : "#475569",
              pulse: isBreaking,
              text: p.title,
              href: `/${p.slug}`,
              external: false,
              seconds,
            });
          }
        }
      }

      if (!active) return;
      setItems(list.filter((i) => i.text.trim()));
      setIndex(0);
    }

    void load();
    const timer = window.setInterval(load, 60_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const item = items.length ? items[index % items.length] : null;

  useEffect(() => {
    if (!item || items.length < 2 || paused || !item.seconds) return;
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % items.length), item.seconds * 1000);
    return () => window.clearTimeout(t);
  }, [item, items.length, paused]);

  if (!item) return null;

  const text = (
    <span key={item.key} className="line-clamp-2 animate-[tpTickerIn_.45s_ease] sm:line-clamp-1 sm:block sm:truncate">
      {item.text}
    </span>
  );

  return (
    <div
      className="relative border-t border-white/10 bg-[#0B0D0F]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => setTouchX(e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX === null || items.length < 2) return;
        const dx = e.changedTouches[0].clientX - touchX;
        if (Math.abs(dx) > 40) {
          setIndex((i) => (dx < 0 ? i + 1 : i - 1 + items.length) % items.length);
        }
        setTouchX(null);
      }}
    >
      <div className="mx-auto flex min-h-[52px] max-w-[1280px] items-center gap-2.5 px-4 py-2 sm:h-11 sm:min-h-0 sm:gap-3 sm:px-6 sm:py-0">
        <span
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded px-1.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.12em] sm:self-auto sm:px-2 sm:text-[10px] sm:tracking-[0.14em]"
          style={{ background: item.color, color: "#fff" }}
        >
          {item.pulse && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />}
          {item.label}
        </span>

        <div className="min-w-0 flex-1 overflow-hidden text-[13.5px] font-semibold leading-snug text-white sm:text-sm">
          {item.href ? (
            item.external ? (
              <a href={item.href} target="_blank" rel="noopener noreferrer" className="block hover:text-[#f04b68]">
                {text}
              </a>
            ) : (
              <Link href={item.href} className="block hover:text-[#f04b68]">
                {text}
              </Link>
            )
          ) : (
            text
          )}
        </div>

        {items.length > 1 && (
          <span className="shrink-0 self-start pt-1 text-[10px] font-bold tabular-nums text-white/40 sm:hidden">
            {(index % items.length) + 1}/{items.length}
          </span>
        )}

        {items.length > 1 && (
          <div className="hidden shrink-0 items-center gap-1 sm:flex">
            <button
              type="button"
              aria-label="Lajmi i mëparshëm"
              onClick={() => setIndex((i) => (i - 1 + items.length) % items.length)}
              className="flex h-7 w-7 items-center justify-center rounded-full text-white/60 hover:bg-white/10 hover:text-white"
            >
              ‹
            </button>
            <span className="min-w-[34px] text-center text-[11px] font-bold tabular-nums text-white/40">
              {(index % items.length) + 1}/{items.length}
            </span>
            <button
              type="button"
              aria-label="Lajmi tjetër"
              onClick={() => setIndex((i) => (i + 1) % items.length)}
              className="flex h-7 w-7 items-center justify-center rounded-full text-white/60 hover:bg-white/10 hover:text-white"
            >
              ›
            </button>
          </div>
        )}
      </div>

      {/* Shiriti i kohes deri te lajmi tjeter */}
      {items.length > 1 && item.seconds && (
        <span
          key={`p-${item.key}-${index}`}
          className="absolute bottom-0 left-0 h-[2px] bg-[#D41C3D]"
          style={{
            animation: `tpTickerProgress ${item.seconds}s linear forwards`,
            animationPlayState: paused ? "paused" : "running",
          }}
        />
      )}
    </div>
  );
}
