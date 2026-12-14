"use client";

/* Kalkulatori Shengen 90/180: sa dite ke perdorur dhe sa te kane mbetur ne zonen Shengen.
   Rregulla: ne cdo periudhe 180-ditore mund te qendrosh deri ne 90 dite (dita e hyrjes dhe e daljes numerohen). */

import { useEffect, useMemo, useState } from "react";
import LineIcon from "./LineIcon";

type Trip = { from: string; to: string };
const KEY = "tp-shengen-trips";
const DAY = 864e5;
const dayNum = (s: string) => Math.floor(Date.parse(`${s}T00:00:00Z`) / DAY);
const toStr = (n: number) => new Date(n * DAY).toISOString().slice(0, 10);
const fmt = (n: number) => new Date(n * DAY).toLocaleDateString("sq-AL", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const todayStr = () => new Date().toISOString().slice(0, 10);

function daysSet(trips: Trip[]) {
  const set = new Set<number>();
  for (const t of trips) {
    if (!t.from || !t.to) continue;
    const a = dayNum(t.from), b = dayNum(t.to);
    if (Number.isNaN(a) || Number.isNaN(b) || b < a || b - a > 400) continue;
    for (let d = a; d <= b; d++) set.add(d);
  }
  return set;
}
const usedOn = (set: Set<number>, ref: number) => {
  let n = 0;
  for (let d = ref - 179; d <= ref; d++) if (set.has(d)) n++;
  return n;
};

export default function ShengenCalculator() {
  const [trips, setTrips] = useState<Trip[]>([{ from: "", to: "" }]);
  const [ref, setRef] = useState(todayStr);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null") as Trip[] | null;
      if (saved?.length) queueMicrotask(() => setTrips(saved));
    } catch {}
    queueMicrotask(() => setLoaded(true));
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(trips));
    } catch {}
  }, [trips, loaded]);

  const r = useMemo(() => {
    const set = daysSet(trips);
    const refN = dayNum(ref);
    if (Number.isNaN(refN)) return null;
    // ditet para dates se zgjedhur (pa e numeruar vete diten, sepse ajo eshte dita e hyrjes se planifikuar)
    const before = new Set([...set].filter((d) => d < refN));
    const used = usedOn(set, refN);
    // sa dite mund te qendrosh nese hyn ne daten e zgjedhur
    let stay = 0;
    const sim = new Set(before);
    while (stay < 90) {
      const d = refN + stay;
      sim.add(d);
      if (usedOn(sim, d) > 90) break;
      stay++;
    }
    // kur lirohen ditet: data e pare kur mund te qendrosh 90 dite rresht
    let full = refN;
    for (let i = 0; i < 400; i++) {
      const s2 = new Set(before);
      let ok = true;
      for (let k = 0; k < 90; k++) {
        s2.add(full + k);
        if (usedOn(s2, full + k) > 90) { ok = false; break; }
      }
      if (ok) break;
      full++;
    }
    return { used, left: Math.max(0, 90 - used), stay, lastDay: stay ? refN + stay - 1 : null, full, refN };
  }, [trips, ref]);

  const set = (i: number, k: keyof Trip, v: string) => setTrips((t) => t.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const field = "w-full rounded-xl border border-white/15 bg-[#15181b] px-3 py-2.5 text-sm text-white outline-none focus:border-[#D41C3D] [color-scheme:dark]";

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <div className="tp-box rounded-2xl p-5 sm:p-6">
        <h2 className="tp-box-title text-lg font-extrabold">1. Udhëtimet e tua në zonën Shengen</h2>
        <p className="tp-box-text mt-1 text-sm">Shëno datën e hyrjes dhe të daljes për çdo udhëtim të 6 muajve të fundit. Ruhen vetëm në telefonin/kompjuterin tënd.</p>
        <div className="mt-4 grid gap-3">
          {trips.map((t, i) => (
            <div key={i} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
              <label className="grid gap-1 text-xs font-bold text-white/60">Hyrja<input type="date" className={field} value={t.from} onChange={(e) => set(i, "from", e.target.value)} /></label>
              <label className="grid gap-1 text-xs font-bold text-white/60">Dalja<input type="date" className={field} value={t.to} onChange={(e) => set(i, "to", e.target.value)} /></label>
              <button type="button" aria-label="Hiq udhëtimin" onClick={() => setTrips((x) => (x.length > 1 ? x.filter((_, j) => j !== i) : [{ from: "", to: "" }]))} className="tp-box-btn2 h-[42px] rounded-xl px-3 text-sm font-bold">✕</button>
            </div>
          ))}
        </div>
        <button type="button" onClick={() => setTrips((x) => [...x, { from: "", to: "" }])} className="tp-box-btn2 mt-3 rounded-xl px-4 py-2 text-sm font-bold">+ Shto udhëtim</button>

        <h2 className="tp-box-title mt-7 text-lg font-extrabold">2. Kur do të hysh (ose data që do të kontrollosh)</h2>
        <input type="date" className={`${field} mt-3 max-w-[220px]`} value={ref} onChange={(e) => setRef(e.target.value)} />
      </div>

      <div className="tp-box h-fit rounded-2xl p-5 sm:p-6 lg:sticky lg:top-24" aria-live="polite">
        {r && (
          <>
            <p className="tp-box-text text-xs font-bold uppercase tracking-wider">Më {fmt(r.refN)}</p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-white/5 p-4">
                <p className="tp-box-text text-xs font-bold">Ditë të përdorura</p>
                <p className="tp-box-title text-4xl font-black tabular-nums">{r.used}<span className="text-lg text-white/40">/90</span></p>
              </div>
              <div className="rounded-xl p-4" style={{ background: r.left > 0 ? "rgba(34,197,94,.12)" : "rgba(239,68,68,.14)" }}>
                <p className="tp-box-text text-xs font-bold">Ditë të mbetura</p>
                <p className="text-4xl font-black tabular-nums" style={{ color: r.left > 0 ? "#22c55e" : "#ef4444" }}>{r.left}</p>
              </div>
            </div>
            <div className="mt-4 rounded-xl border border-white/10 p-4 text-sm leading-relaxed">
              {r.stay > 0 && r.lastDay !== null ? (
                <p className="tp-box-title flex items-start gap-2"><LineIcon name="calendar" className="mt-0.5 text-[#f04b68]" /><span>Nëse hyn më <b>{fmt(r.refN)}</b>, mund të qëndrosh deri në <b>{r.stay} ditë</b>, pra deri më <b>{fmt(r.lastDay)}</b>.</span></p>
              ) : (
                <p className="tp-box-title flex items-start gap-2"><LineIcon name="alert" className="mt-0.5 text-[#ef4444]" /><span>Më {fmt(r.refN)} nuk ke ditë të lira. Duhet të presësh që të lirohen ditët e udhëtimeve të vjetra.</span></p>
              )}
              {r.full > r.refN && <p className="tp-box-text mt-2">Për të qëndruar plot <b>90 ditë</b> rresht, hyrja më e hershme: <b>{fmt(r.full)}</b>.</p>}
            </div>
            <p className="tp-box-text mt-4 text-xs leading-relaxed">Llogaritja është orientuese. Vendimin përfundimtar në kufi e merr policia kufitare. Për pasaportat e Kosovës, Shqipërisë, Serbisë dhe Maqedonisë së Veriut vlen e njëjta rregull 90/180.</p>
            <button type="button" onClick={() => setRef(toStr(Math.floor(Date.now() / DAY)))} className="tp-box-btn2 mt-3 rounded-xl px-4 py-2 text-xs font-bold">Kontrollo për sot</button>
          </>
        )}
      </div>
    </div>
  );
}
