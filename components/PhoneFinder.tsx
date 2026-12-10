"use client";
/* Gjej telefonin (si GSMArena "Phone finder"): marka, cmimi, RAM, bateria, ekrani, kerkimi */
import { useMemo, useState } from "react";
import DeviceCard from "./DeviceCard";
import Link from "next/link";
import { deviceName, type Device } from "../lib/tech";

export default function PhoneFinder({ devices, initialBrand = "" }: { devices: Device[]; initialBrand?: string }) {
  const brands = useMemo(() => [...new Set(devices.map((d) => d.brand))].sort(), [devices]);
  const [brand, setBrand] = useState(initialBrand);
  const [q, setQ] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [minBat, setMinBat] = useState("");
  const [minRam, setMinRam] = useState("");
  const [sort, setSort] = useState("new");

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    const ramMax = (r: string | null) => Math.max(0, ...(r || "").split(/[^\d]+/).filter(Boolean).map(Number));
    const r = devices.filter(
      (d) =>
        (!brand || d.brand === brand) &&
        (!s || deviceName(d).toLowerCase().includes(s)) &&
        (!maxPrice || (d.price_eur !== null && d.price_eur <= Number(maxPrice))) &&
        (!minBat || (d.battery_mah ?? 0) >= Number(minBat)) &&
        (!minRam || ramMax(d.ram_gb) >= Number(minRam))
    );
    if (sort === "pop") r.sort((a, b) => b.popularity - a.popularity);
    if (sort === "bat") r.sort((a, b) => (b.battery_mah ?? 0) - (a.battery_mah ?? 0));
    if (sort === "cheap") r.sort((a, b) => (a.price_eur ?? 1e9) - (b.price_eur ?? 1e9));
    return r;
  }, [devices, brand, q, maxPrice, minBat, minRam, sort]);

  const sel = "tp-t-field rounded-xl px-3 py-2.5 text-sm";

  return (
    <div className="grid gap-6 lg:grid-cols-[230px_minmax(0,1fr)]">
      <aside className="h-fit lg:sticky lg:top-24">
        <p className="tp-t-kicker">Markat</p>
        <div className="mt-2 grid grid-cols-3 gap-1.5 lg:grid-cols-2">
          <button type="button" onClick={() => setBrand("")} className={`${!brand ? "tp-t-btn" : "tp-t-card tp-t-title"} rounded-lg px-2 py-2 text-xs font-extrabold uppercase`}>Të gjitha</button>
          {brands.map((b) => (
            <button key={b} type="button" onClick={() => setBrand(b)} className={`${brand === b ? "tp-t-btn" : "tp-t-card tp-t-title"} rounded-lg px-2 py-2 text-xs font-extrabold uppercase`}>{b}</button>
          ))}
        </div>
      </aside>
      <div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          <input className={`${sel} col-span-2 sm:col-span-1`} placeholder="Kërko modelin…" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className={sel} value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} aria-label="Çmimi">
            <option value="">Çdo çmim</option>
            {[200, 300, 500, 800, 1000, 1500].map((n) => <option key={n} value={n}>deri {n} €</option>)}
          </select>
          <select className={sel} value={minRam} onChange={(e) => setMinRam(e.target.value)} aria-label="RAM">
            <option value="">Çdo RAM</option>
            {[6, 8, 12, 16].map((n) => <option key={n} value={n}>{n}+ GB RAM</option>)}
          </select>
          <select className={sel} value={minBat} onChange={(e) => setMinBat(e.target.value)} aria-label="Bateria">
            <option value="">Çdo bateri</option>
            {[4000, 4500, 5000, 6000].map((n) => <option key={n} value={n}>{n}+ mAh</option>)}
          </select>
          <select className={sel} value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Renditja">
            <option value="new">Më të rejat</option>
            <option value="pop">Më të kërkuarit</option>
            <option value="bat">Bateria më e madhe</option>
            <option value="cheap">Më të lirët</option>
          </select>
        </div>
        <p className="tp-t-muted mt-3 text-sm">{list.length} telefona</p>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {list.map((d) => (
            <DeviceCard key={d.id} d={d} />
          ))}
        </div>
      </div>
    </div>
  );
}
