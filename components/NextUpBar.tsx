"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ReadItem } from "../lib/readNext";

/* Kur lexuesi ka lexuar rreth 60% te lajmit, del poshte "Lajmi tjeter" – nje prekje dhe vazhdon leximin. */
export default function NextUpBar({ item, accent = "#D41C3D", mobile = false }: { item: ReadItem | null | undefined; accent?: string; mobile?: boolean }) {
  const [show, setShow] = useState(false);
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    if (!item) return;
    try { if (sessionStorage.getItem("tp-nextup-off") === "1") { setClosed(true); return; } } catch {}
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      if (max < 400) return;
      setShow(window.scrollY / max > 0.55);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [item]);

  if (!item || closed) return null;

  return (
    <div
      className={`tp-keep-dark fixed inset-x-3 z-[90] mx-auto max-w-xl transition-all duration-300 ${mobile ? "bottom-[78px]" : "bottom-5"} ${show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"}`}
      aria-hidden={!show}
    >
      <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#141618]/95 p-2.5 pr-2 text-white shadow-[0_12px_40px_rgba(0,0,0,.45)] backdrop-blur">
        <Link href={`/${item.slug}`} className="flex min-w-0 flex-1 items-center gap-3" tabIndex={show ? 0 : -1}>
          {item.image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={item.image_url} alt="" className="h-12 w-16 shrink-0 rounded-lg object-cover" />
          )}
          <span className="min-w-0">
            <span className="block text-[10px] font-extrabold uppercase tracking-wider" style={{ color: accent }}>Lajmi tjetër →</span>
            <span className="line-clamp-2 text-[14px] font-bold leading-snug text-white">{item.title}</span>
          </span>
        </Link>
        <button
          type="button"
          aria-label="Mbyll"
          tabIndex={show ? 0 : -1}
          onClick={() => { setClosed(true); try { sessionStorage.setItem("tp-nextup-off", "1"); } catch {} }}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-white/60 hover:bg-white/10 hover:text-white"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
