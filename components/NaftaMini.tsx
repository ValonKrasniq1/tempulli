"use client";
/* Nafta sot – rreshti i vogel ne ballinë (nen Kufiri live), si kartelat e kufirit. Del vetem me te dhenat e NaftaSot. */
import Link from "next/link";
import { useEffect, useState } from "react";

type Fuel = { name: string; today: number };
type Src = { name: string; link: string; note: string; updated: string };

export default function NaftaMini() {
  const [fuels, setFuels] = useState<Fuel[] | null>(null);
  const [src, setSrc] = useState<Src | null>(null);
  useEffect(() => {
    let alive = true;
    fetch("/api/sherbime")
      .then((r) => r.json())
      .then((d) => {
        if (!alive) return;
        setFuels(Array.isArray(d?.fuels) ? d.fuels : []);
        setSrc(d?.src || null);
      })
      .catch(() => alive && setFuels([]));
    return () => {
      alive = false;
    };
  }, []);
  if (!fuels || fuels.length === 0) return null;
  return (
    <div className="mt-10">
      <div className="mb-4 flex items-center justify-between gap-3 border-b-2 border-[#D41C3D] pb-2.5">
        <h2 className="text-xl font-extrabold tracking-tight"><Link href="/nafta" className="hover:text-[#ff647e]">Nafta sot</Link></h2>
        <Link href="/nafta" className="text-sm font-semibold text-white/70 hover:text-[#f04b68]">Të gjitha →</Link>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {fuels.slice(0, 4).map((f) => {
          return (
            <Link key={f.name} href="/nafta" className="tp-box rounded-xl px-3.5 py-3 transition-colors hover:border-[#D41C3D]/60">
              <p className="tp-box-title truncate text-sm font-bold">{f.name}</p>
              <p className="mt-1.5 flex items-baseline justify-between gap-2">
                <span className="tp-box-title text-lg font-black tabular-nums">{f.today.toFixed(2).replace(".", ",")} €</span>
              </p>
            </Link>
          );
        })}
      </div>
      {src && (
        <p className="mt-2 text-xs text-white/40">
          {src.note} · Burimi:{" "}
          {src.link ? <a href={src.link} target="_blank" rel="noopener" className="underline">{src.name}</a> : src.name}
          {src.updated ? ` · ${src.updated}` : ""}
        </p>
      )}
    </div>
  );
}
