"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { editionOf, useEdition } from "../lib/edition";

/* Shigjeta prane logos: edicionet e Tempullit (Tempulli / Tech / Sport / Lugina). */
export default function EditionPicker({ tech: techProp = false, sport = false }: { tech?: boolean; sport?: boolean }) {
  // Tech ose Sport: faqet e veta, asnje edicion nuk shenohet aktiv
  const tech = techProp || sport;
  const [key, setKey] = useEdition();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const lugina = pathname === "/lugina";
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const current = editionOf(key);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={`Edicioni: ${sport ? "Tempulli Sport" : tech ? "Tempulli Tech" : current.label}. Ndrysho edicionin`}
        className="flex h-11 items-center gap-1.5 rounded-lg px-1.5 sm:px-2 text-sm font-bold text-white/80 hover:bg-white/10 hover:text-white"
      >
        <span className="hidden sm:inline">{sport ? "Sport" : tech ? "Tech" : lugina ? "Lugina" : key !== "te-gjitha" ? current.label : "Edicionet"}</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`transition-transform ${open ? "rotate-180" : ""}`}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <ul role="listbox" aria-label="Edicionet" className={`tp-edition-menu absolute ${tech ? "-left-44" : "-left-24"} top-full z-50 mt-2 w-72 sm:left-0 overflow-hidden rounded-xl shadow-2xl`}>
          <li className="tp-edition-desc px-4 pb-1 pt-3 text-[11px] font-extrabold uppercase tracking-wider opacity-50" aria-hidden="true">Edicionet e Tempullit</li>
          {/* Tempulli: portali kryesor (kthen edhe filtrin e vjeter te ballines ne "Te gjitha") */}
          <li role="option" aria-selected={!tech && !lugina}>
            <Link
              href="/"
              onClick={() => {
                setKey("te-gjitha");
                setOpen(false);
              }}
              className="tp-edition-item flex w-full items-center gap-3 px-4 py-3.5 text-left text-[15px] font-bold"
            >
              <svg width="18" height="18" viewBox="0 0 64 64" className="shrink-0 rounded-[4px]" aria-hidden="true">
                <rect width="64" height="64" fill="#D41C3D" />
                <path d="M18.7 6.73 L18.79 48.84 L19.48 52.93 L20.44 55.36 L21.74 57.27 L23.91 59.09 L26.6 60.22 L29.99 60.83 L38.24 60.65 L45.27 59.18 L44.57 49.89 L40.06 50.32 L35.63 50.23 L33.72 49.71 L32.59 48.5 L31.81 44.68 L31.81 25.66 L42.4 25.57 L42.49 15.07 L31.81 14.81 L31.81 3 Z" fill="white" />
              </svg>
              <span>
                <span className="block">Tempulli<span style={{ color: "#D41C3D" }}>.</span></span>
                <span className="tp-edition-desc block text-xs font-semibold opacity-55">Lajmet kryesore: Kosovë, Luginë, diasporë</span>
              </span>
            </Link>
          </li>
          {/* Tempulli Tech: faqja e vet e teknologjise */}
          <li role="option" aria-selected={false} className="border-t border-white/10">
            <Link href="/teknologji" onClick={() => setOpen(false)} aria-current={techProp ? "page" : undefined} className={`tp-edition-item flex w-full items-center gap-3 px-4 py-3.5 text-left text-[15px] font-bold ${techProp ? "tp-edition-tech-on" : ""}`}>
              <svg width="18" height="18" viewBox="0 0 64 64" className="shrink-0 rounded-[4px]" aria-hidden="true">
                <rect width="64" height="64" fill="#288B5F" />
                <path d="M18.7 6.73 L18.79 48.84 L19.48 52.93 L20.44 55.36 L21.74 57.27 L23.91 59.09 L26.6 60.22 L29.99 60.83 L38.24 60.65 L45.27 59.18 L44.57 49.89 L40.06 50.32 L35.63 50.23 L33.72 49.71 L32.59 48.5 L31.81 44.68 L31.81 25.66 L42.4 25.57 L42.49 15.07 L31.81 14.81 L31.81 3 Z" fill="white" />
              </svg>
              <span>
                <span className="block">Tempulli <span style={{ color: "#34c47e" }}>Tech</span></span>
                <span className="tp-edition-desc block text-xs font-semibold opacity-55">Teknologji, telefona, kompjutera, AI</span>
              </span>
            </Link>
          </li>
          {/* Tempulli Sport: faqja e vet e sportit */}
          <li role="option" aria-selected={false}>
            <Link href="/sport" onClick={() => setOpen(false)} aria-current={sport ? "page" : undefined} className={`tp-edition-item flex w-full items-center gap-3 px-4 py-3.5 text-left text-[15px] font-bold ${sport ? "tp-edition-sport-on" : ""}`}>
              <svg width="18" height="18" viewBox="0 0 64 64" className="shrink-0 rounded-[4px]" aria-hidden="true">
                <rect width="64" height="64" fill="#1D4ED8" />
                <path d="M18.7 6.73 L18.79 48.84 L19.48 52.93 L20.44 55.36 L21.74 57.27 L23.91 59.09 L26.6 60.22 L29.99 60.83 L38.24 60.65 L45.27 59.18 L44.57 49.89 L40.06 50.32 L35.63 50.23 L33.72 49.71 L32.59 48.5 L31.81 44.68 L31.81 25.66 L42.4 25.57 L42.49 15.07 L31.81 14.81 L31.81 3 Z" fill="white" />
              </svg>
              <span>
                <span className="block">Tempulli <span style={{ color: "#3b82f6" }}>Sport</span></span>
                <span className="tp-edition-desc block text-xs font-semibold opacity-55">Futboll, Kombëtarja, rezultatet, tabelat</span>
              </span>
            </Link>
          </li>
          {/* Tempulli Lugina: faqja e vet e Lugines */}
          <li role="option" aria-selected={false}>
            <Link href="/lugina" onClick={() => setOpen(false)} className={`tp-edition-item flex w-full items-center gap-3 px-4 py-3.5 text-left text-[15px] font-bold`}>
              <svg width="18" height="18" viewBox="0 0 64 64" className="shrink-0 rounded-[4px]" aria-hidden="true">
                <rect width="64" height="64" fill="#EA580C" />
                <path d="M18.7 6.73 L18.79 48.84 L19.48 52.93 L20.44 55.36 L21.74 57.27 L23.91 59.09 L26.6 60.22 L29.99 60.83 L38.24 60.65 L45.27 59.18 L44.57 49.89 L40.06 50.32 L35.63 50.23 L33.72 49.71 L32.59 48.5 L31.81 44.68 L31.81 25.66 L42.4 25.57 L42.49 15.07 L31.81 14.81 L31.81 3 Z" fill="white" />
              </svg>
              <span>
                <span className="block">Tempulli <span style={{ color: "#fb923c" }}>Lugina</span></span>
                <span className="tp-edition-desc block text-xs font-semibold opacity-55">Preshevë, Bujanoc, Medvegjë</span>
              </span>
            </Link>
          </li>
        </ul>
      )}
    </div>
  );
}
