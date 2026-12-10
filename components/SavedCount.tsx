"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSaved, SAVED_EVENT, SAVED_KEY } from "../lib/saved";

/* Ikona ne header: sa lajme ka ruajtur lexuesi. Ne celular del vetem kur ka te pakten 1. */
export default function SavedCount({ accent = "#D41C3D" }: { accent?: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const sync = () => setN(getSaved().length);
    sync();
    const onStorage = (e: StorageEvent) => { if (e.key === SAVED_KEY) sync(); };
    window.addEventListener(SAVED_EVENT, sync);
    window.addEventListener("storage", onStorage);
    return () => { window.removeEventListener(SAVED_EVENT, sync); window.removeEventListener("storage", onStorage); };
  }, []);

  return (
    <Link
      href="/te-ruajturat"
      aria-label={n ? `Lajmet e ruajtura (${n})` : "Lajmet e ruajtura"}
      title="Lajmet e ruajtura"
      className={`relative h-9 w-9 items-center justify-center rounded-full hover:bg-white/10 sm:h-10 sm:w-10 ${n ? "flex" : "hidden sm:flex"}`}
    >
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 3h12v18l-6-4-6 4V3Z" />
      </svg>
      {n > 0 && (
        <span className="tp-t-white absolute right-0.5 top-0.5 grid h-[17px] min-w-[17px] place-items-center rounded-full px-1 text-[10px] font-black leading-none text-white" style={{ background: accent }}>
          {n > 99 ? "99+" : n}
        </span>
      )}
    </Link>
  );
}
