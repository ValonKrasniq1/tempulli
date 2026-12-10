"use client";

import Link from "next/link";
import { editionOf, useEdition } from "../lib/edition";

/* Rreshti i qyteteve/vendeve te edicionit (si te Telegrafi). */
export default function EditionPlaces() {
  const [key] = useEdition();
  const ed = editionOf(key);
  if (!ed.places.length) return null;
  return (
    <nav aria-label={`Vendet – ${ed.label}`} className="tp-places border-t border-white/10">
      <div className="mx-auto flex max-w-[1280px] gap-6 overflow-x-auto whitespace-nowrap px-4 py-2.5 text-[13px] font-semibold text-white/60 [scrollbar-width:none] sm:px-6">
        <span className="shrink-0 font-extrabold" style={{ color: "#f04b68" }}>{ed.label}</span>
        {ed.places.map((p) => (
          <Link key={p.name} href={p.q ? `/search?q=${encodeURIComponent(p.q)}` : "/kufiri"} className="shrink-0 hover:text-white">
            {p.name}
          </Link>
        ))}
      </div>
    </nav>
  );
}
