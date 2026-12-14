"use client";

/* Kufiri live (i vogel) per ballinë: pritjet ne pikat kufitare te Kosoves (MPB), lexohet kur del ne ekran. */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { MpbRow } from "../lib/mpb";

const num = (v: string) => {
  const n = (v || "").match(/\d+/g);
  return n ? Math.max(...n.map(Number)) : 0;
};
const fmt = (v: string) => {
  const m = (v || "").match(/(\d+)\s*[-–]\s*(\d+)/);
  return m ? `${Number(m[1])}–${Number(m[2])}` : String(num(v));
};
const tone = (n: number) => (n >= 30 ? "#ef4444" : n >= 10 ? "#f59e0b" : "#22c55e");

function Wait({ label, v }: { label: string; v: string }) {
  const n = num(v);
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-wider text-white/45">{label}</p>
      <p className="text-lg font-black leading-tight tabular-nums" style={{ color: tone(n) }}>
        {fmt(v)}<span className="ml-0.5 text-[10px] font-bold text-white/50">min</span>
      </p>
    </div>
  );
}

export default function KufiriMini() {
  const ref = useRef<HTMLDivElement>(null);
  const [rows, setRows] = useState<MpbRow[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const load = async () => {
      try {
        const r = await fetch("/api/kufiri");
        const d = await r.json();
        const list: MpbRow[] = d?.mpb?.rows || [];
        if (!list.length) throw new Error("bosh");
        setRows(list);
        setFailed(false);
      } catch {
        setFailed(true);
      }
    };
    const io = new IntersectionObserver((e) => {
      if (e[0]?.isIntersecting) {
        io.disconnect();
        load();
        timer = setInterval(load, 120000);
      }
    }, { rootMargin: "300px" });
    io.observe(el);
    return () => {
      io.disconnect();
      if (timer) clearInterval(timer);
    };
  }, []);

  const top = (rows || [])
    .map((r) => ({ r, w: Math.max(num(r.carIn), num(r.carOut)) }))
    .sort((a, b) => b.w - a.w);
  const row = useRef<HTMLDivElement>(null);
  const slide = (d: number) => row.current?.scrollBy({ left: d * 220, behavior: "smooth" });
  // Ne desktop: terhiq me maus (si swipe ne telefon)
  const drag = useRef({ on: false, x: 0, left: 0, moved: false });
  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !row.current) return;
    drag.current = { on: true, x: e.clientX, left: row.current.scrollLeft, moved: false };
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const el = row.current;
    if (!d.on || !el) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 5) {
      d.moved = true;
      el.style.scrollSnapType = "none";
      el.style.cursor = "grabbing";
    }
    if (d.moved) el.scrollLeft = d.left - dx;
  };
  const onUp = () => {
    const el = row.current;
    drag.current.on = false;
    if (el) {
      el.style.cursor = "";
      el.style.scrollSnapType = "";
    }
  };
  const onClickCapture = (e: React.MouseEvent) => {
    if (drag.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      drag.current.moved = false;
    }
  };

  return (
    <div ref={ref} className="mt-10">
      <div className="mb-4 flex items-center justify-between gap-3 border-b-2 border-[#D41C3D] pb-2.5">
        <h2 className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight">
          <span className="relative flex h-3 w-3 shrink-0" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#D41C3D] opacity-60" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-[#D41C3D]" />
          </span>
          <Link href="/kufiri" className="hover:text-[#ff647e]">Kufiri live</Link>
        </h2>
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" onClick={() => slide(-1)} aria-label="Majtas" className="tp-box tp-slide-arrow hidden h-8 w-8 items-center justify-center rounded-full text-sm sm:flex">‹</button>
          <button type="button" onClick={() => slide(1)} aria-label="Djathtas" className="tp-box tp-slide-arrow hidden h-8 w-8 items-center justify-center rounded-full text-sm sm:flex">›</button>
          <Link href="/kufiri" className="ml-1 text-sm font-semibold text-white/70 hover:text-[#f04b68]">Të gjitha →</Link>
        </div>
      </div>

      {failed && !rows ? (
        <Link href="/kufiri" className="tp-box tp-box-text block rounded-xl px-5 py-4 text-sm">
          Pritjet në pikat kufitare i gjen te faqja Kufiri sot →
        </Link>
      ) : (
        <div ref={row} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={onUp} onClickCapture={onClickCapture} onDragStart={(e) => e.preventDefault()} className="tp-noscroll -mx-1 flex cursor-grab snap-x snap-mandatory select-none gap-3 overflow-x-auto px-1 pb-1" style={{ scrollbarWidth: "none" }}>
          {(rows ? top : Array.from({ length: 5 }, () => null)).map((t, i) =>
            t ? (
              <Link key={t.r.name} href="/kufiri" draggable={false} className="tp-box w-[172px] shrink-0 snap-start rounded-xl px-3.5 py-3 transition-colors hover:border-[#D41C3D]/60">
                <p className="tp-box-title truncate text-sm font-bold">{t.r.name}</p>
                <div className="mt-1.5 flex justify-between gap-2">
                  <Wait label="Hyrje" v={t.r.carIn} />
                  <Wait label="Dalje" v={t.r.carOut} />
                </div>
              </Link>
            ) : (
              <div key={i} className="tp-box h-[76px] w-[172px] shrink-0 animate-pulse rounded-xl" />
            )
          )}
        </div>
      )}
      <p className="mt-2 text-[11px] text-white/40">Pritja për automjete · Burimi: Policia e Kosovës (MPB)</p>
    </div>
  );
}
