"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSaved, toggleSaved, SAVED_EVENT, SAVED_KEY } from "../lib/saved";

/* Butoni "Ruaj lajmin" per desktop – lajmi del te /te-ruajturat */
export default function SaveButton({ id, accent = "#D41C3D", className = "" }: { id: number; accent?: string; className?: string }) {
  const [saved, setSaved] = useState(false);
  const [hint, setHint] = useState(false);

  useEffect(() => {
    const sync = () => setSaved(getSaved().includes(id));
    sync();
    const onStorage = (e: StorageEvent) => { if (e.key === SAVED_KEY) sync(); };
    window.addEventListener(SAVED_EVENT, sync);
    window.addEventListener("storage", onStorage);
    return () => { window.removeEventListener(SAVED_EVENT, sync); window.removeEventListener("storage", onStorage); };
  }, [id]);

  return (
    <span className={`relative inline-flex items-center gap-3 ${className}`}>
      <button
        type="button"
        aria-pressed={saved}
        onClick={() => { const on = toggleSaved(id); setSaved(on); setHint(on); if (on) setTimeout(() => setHint(false), 3500); }}
        className="tp-t-white inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-bold transition-colors"
        style={saved ? { background: accent, borderColor: accent, color: "#fff" } : { borderColor: "rgba(255,255,255,.25)" }}
      >
        <svg width="17" height="17" viewBox="0 0 24 24" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 3h12v18l-6-4-6 4V3Z" />
        </svg>
        {saved ? "U ruajt" : "Ruaj lajmin"}
      </button>
      {hint && (
        <Link href="/te-ruajturat" className="text-sm font-semibold underline underline-offset-2" style={{ color: accent }}>
          Shiko të ruajturat →
        </Link>
      )}
    </span>
  );
}
