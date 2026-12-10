"use client";
/* Filtrat e Tech Shop: kategoria, gjendja, marka, qyteti, kerkimi, renditja */
import { useMemo, useState } from "react";
import TechProductCard from "./TechProductCard";
import { PRODUCT_CATEGORIES, PRODUCT_CONDITIONS, type TechProduct } from "../lib/tech";

export default function TechShopBrowser({ items, initialQ = "" }: { items: TechProduct[]; initialQ?: string }) {
  const [q, setQ] = useState(initialQ);
  const [cat, setCat] = useState("");
  const [cond, setCond] = useState("");
  const [city, setCity] = useState("");
  const [sort, setSort] = useState("new");
  const cities = useMemo(() => [...new Set(items.map((x) => x.tech_partners?.city).filter(Boolean) as string[])], [items]);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    const r = items.filter(
      (x) =>
        (!cat || x.category === cat) &&
        (!cond || x.condition === cond) &&
        (!city || x.tech_partners?.city === city) &&
        (!s || `${x.title} ${x.brand || ""}`.toLowerCase().includes(s))
    );
    if (sort === "low") r.sort((a, b) => (a.price ?? 1e9) - (b.price ?? 1e9));
    if (sort === "high") r.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    return r;
  }, [items, q, cat, cond, city, sort]);

  const chip = (on: boolean) => `${on ? "tp-t-btn" : "tp-t-chip"} shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold`;
  const sel = "tp-t-field rounded-xl px-3 py-2.5 text-sm";

  return (
    <div>
      <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        <button type="button" className={chip(!cat)} onClick={() => setCat("")}>Të gjitha</button>
        {PRODUCT_CATEGORIES.filter((c) => items.some((x) => x.category === c)).map((c) => (
          <button type="button" key={c} className={chip(cat === c)} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <input className={`${sel} col-span-2 sm:col-span-1`} placeholder="Kërko: iPhone 15, AirPods…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className={sel} value={cond} onChange={(e) => setCond(e.target.value)} aria-label="Gjendja">
          <option value="">Çdo gjendje</option>
          {PRODUCT_CONDITIONS.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className={sel} value={city} onChange={(e) => setCity(e.target.value)} aria-label="Qyteti">
          <option value="">Çdo qytet</option>
          {cities.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className={sel} value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Renditja">
          <option value="new">Më të rejat</option>
          <option value="low">Çmimi: më i ulët</option>
          <option value="high">Çmimi: më i lartë</option>
        </select>
      </div>
      {list.length === 0 ? (
        <p className="tp-box-text mt-8">S&apos;u gjet asnjë produkt me këto filtra.</p>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {list.map((x) => <TechProductCard key={x.id} x={x} />)}
        </div>
      )}
    </div>
  );
}
