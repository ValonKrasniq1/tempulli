"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabase";

type P = { slug: string; name: string; host: string; color: string };

/* "Programet ▾" ne meny (si Euronews): paneli me programet + "Shiko te gjitha PROGRAMET" */
export default function ProgramsMenu() {
  const [open, setOpen] = useState(false);
  const [list, setList] = useState<P[] | null>(null);
  const [top, setTop] = useState(0);
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  function toggle() {
    if (!open) {
      const r = btn.current?.getBoundingClientRect();
      setTop(r ? r.bottom + 8 : 120);
      if (list === null) {
        supabase.from("programs").select("slug,name,host,color").eq("active", true).order("sort_order", { ascending: true })
          .then(({ data }) => setList((data as P[]) || []));
      }
    }
    setOpen(!open);
  }

  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!panel.current?.contains(t) && !btn.current?.contains(t)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const scroll = () => setOpen(false);
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
      window.removeEventListener("scroll", scroll);
    };
  }, [open]);

  return (
    <>
      <button ref={btn} type="button" onClick={toggle} aria-expanded={open} className="inline-flex shrink-0 items-center gap-1 hover:text-white">
        Programet
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" className={`transition-transform ${open ? "rotate-180" : ""}`}><path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
      </button>
      {open && (
        <div ref={panel} className="tp-programs-panel fixed inset-x-0 z-50 border-y border-white/10 bg-[#0B0D0F] shadow-2xl" style={{ top }}>
          <div className="mx-auto max-w-[1280px] px-6 py-7">
            {list === null ? (
              <p className="text-sm text-white/50">Duke ngarkuar…</p>
            ) : (
              <div className="grid gap-x-10 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((p) => (
                  <Link key={p.slug} href={`/programet/${p.slug}`} onClick={() => setOpen(false)} className="group block">
                    <span className="block text-[15px] font-black uppercase tracking-tight group-hover:underline" style={{ color: p.color }}>{p.name}</span>
                    {p.host && <span className="block text-sm text-white/75">me {p.host}</span>}
                  </Link>
                ))}
              </div>
            )}
            <Link href="/programet" onClick={() => setOpen(false)} className="mt-6 inline-block text-sm text-white/70">
              Shiko të gjitha <span className="block border-b-2 border-[#D41C3D] pb-1 text-base font-black uppercase text-white">Programet</span>
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
