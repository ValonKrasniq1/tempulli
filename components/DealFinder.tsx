"use client";
/* Ofertat e Tempulli Tech (si "Deal Finder"): kerkim + filtra + kartela me zbritje. */
import Link from "next/link";
import { useMemo, useState } from "react";
import { techImage, type TechProduct } from "../lib/tech";

const eur = (n: number) => `${Number(n).toLocaleString("de-DE", { maximumFractionDigits: 2 })} €`;
const PRICES: [string, number, number][] = [["Deri 100 €", 0, 100], ["100–300 €", 100, 300], ["300–700 €", 300, 700], ["Mbi 700 €", 700, 1e9]];

export default function DealFinder({ deals }: { deals: TechProduct[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [brand, setBrand] = useState("");
  const [range, setRange] = useState("");
  const [minOff, setMinOff] = useState("");
  const [show, setShow] = useState(12);

  const cats = useMemo(() => [...new Set(deals.map((d) => d.category))].sort(), [deals]);
  const brands = useMemo(() => [...new Set(deals.map((d) => d.brand).filter(Boolean) as string[])].sort(), [deals]);
  const off = (d: TechProduct) => Math.round((1 - (d.price || 0) / (d.old_price || 1)) * 100);
  const list = deals.filter((d) => {
    const r = PRICES.find((p) => p[0] === range);
    return (
      (!q || `${d.title} ${d.brand || ""} ${d.tech_partners?.name || ""}`.toLowerCase().includes(q.toLowerCase())) &&
      (!cat || d.category === cat) &&
      (!brand || d.brand === brand) &&
      (!r || ((d.price || 0) >= r[1] && (d.price || 0) < r[2])) &&
      (!minOff || off(d) >= Number(minOff))
    );
  });
  const sel = "tp-t-surface rounded-full px-4 py-2.5 text-sm font-semibold outline-none";

  return (
    <div>
      <label className="tp-t-surface mx-auto flex max-w-2xl items-center gap-3 rounded-full px-5 py-3">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Kërko oferta, produkte ose marka…" aria-label="Kërko oferta" className="w-full bg-transparent outline-none" />
      </label>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <select className={sel} value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Kategoria"><option value="">Të gjitha kategoritë</option>{cats.map((c) => <option key={c}>{c}</option>)}</select>
        <select className={sel} value={brand} onChange={(e) => setBrand(e.target.value)} aria-label="Marka"><option value="">Çdo markë</option>{brands.map((b) => <option key={b}>{b}</option>)}</select>
        <select className={sel} value={range} onChange={(e) => setRange(e.target.value)} aria-label="Çmimi"><option value="">Çdo çmim</option>{PRICES.map((p) => <option key={p[0]}>{p[0]}</option>)}</select>
        <select className={sel} value={minOff} onChange={(e) => setMinOff(e.target.value)} aria-label="Zbritja"><option value="">Çdo zbritje</option><option value="10">10%+</option><option value="20">20%+</option><option value="30">30%+</option></select>
      </div>

      {list.length === 0 ? (
        <p className="tp-t-muted mt-10 text-center">Asnjë ofertë për këtë kërkim.</p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {list.slice(0, show).map((d) => (
            <Link key={d.id} href={`/teknologji/shop/${d.id}`} className="tp-t-card group flex flex-col overflow-hidden rounded-2xl">
              <div className="relative aspect-square bg-white">
                {d.image_paths?.[0] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={techImage(d.image_paths[0])} alt={d.title} loading="lazy" className="h-full w-full object-contain p-4 transition-transform duration-300 group-hover:scale-105" />
                )}
                <span className="absolute left-2 top-2 rounded-md bg-[#D41C3D] px-2 py-1 text-[11px] font-extrabold text-white">−{eur((d.old_price || 0) - (d.price || 0))}</span>
                {d.tech_partners?.name && <span className="absolute bottom-2 right-2 rounded bg-black/60 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">{d.tech_partners.name}</span>}
              </div>
              <div className="flex flex-1 flex-col p-3 sm:p-4">
                <p className="tp-t-title line-clamp-2 text-sm font-extrabold leading-snug sm:text-[15px]">{d.title}</p>
                <p className="mt-1.5 text-sm">
                  <span className="tp-t-muted mr-1.5 line-through">{eur(d.old_price || 0)}</span>
                  <b className="text-[#22c55e]">{eur(d.price || 0)}</b>
                  <span className="tp-t-muted ml-1.5 text-xs">−{off(d)}%</span>
                </p>
                {d.deal_until && <p className="tp-t-muted mt-1 text-[11px]">Deri më {new Date(d.deal_until).toLocaleDateString("sq-AL", { day: "numeric", month: "long" })}</p>}
                <span className="mt-auto block rounded-xl bg-[#22a35a] px-3 py-2.5 text-center text-xs font-extrabold uppercase tracking-wider text-white transition group-hover:bg-[#1c8a4c] sm:mt-3">Shiko ofertën</span>
              </div>
            </Link>
          ))}
        </div>
      )}
      {list.length > show && (
        <div className="mt-8 text-center">
          <button type="button" onClick={() => setShow((n) => n + 12)} className="tp-t-btn2 rounded-full px-6 py-2.5 text-sm font-bold">Shfaq më shumë</button>
        </div>
      )}
    </div>
  );
}
