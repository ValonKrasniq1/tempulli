"use client";
/* "Sa është paga neto?" – Kosovë dhe Luginë (Serbi).
   KOSOVË: pensioni 5% (punëtori) zbritet nga bruto; tatimi mbi pjesën tjetër:
     0% deri 250 €, 8% mbi 250 € deri 450 €, 10% mbi 450 € (punëdhënësi kryesor);
     te punëdhënësi dytësor tatimi është 10% pa shkallë. (ATK; PwC, rishikuar 13.01.2026)
   SERBI: kontributet e punëtorit 19,9% (PIO 14% + shëndetësi 5,15% + papunësi 0,75%),
     me bazë minimale 51.297 RSD dhe maksimale 732.820 RSD (2026);
     tatimi 10% mbi (bruto − pjesa e patatueshme): 34.221 RSD në 2026, 37.369 RSD nga 1.1.2027. */
import { useMemo, useState } from "react";

const field = "tp-mk-field w-full rounded-xl border border-[#353940] bg-[#171A1F] p-3 text-white outline-none focus:border-[#D41C3D]";

function kosovo(gross: number, secondary: boolean) {
  const pension = gross * 0.05;
  const taxable = gross - pension;
  let tax: number;
  if (secondary) tax = taxable * 0.1;
  else if (taxable <= 250) tax = 0;
  else if (taxable <= 450) tax = (taxable - 250) * 0.08;
  else tax = 200 * 0.08 + (taxable - 450) * 0.1;
  return { lines: [["Pensioni (5%)", pension], ["Tatimi në të ardhura", tax]] as [string, number][], net: gross - pension - tax };
}

function serbia(gross: number, now = new Date()) {
  const nonTaxable = now >= new Date("2027-01-01T00:00:00") ? 37369 : 34221;
  const base = Math.min(Math.max(gross, 51297), 732820);
  const contrib = base * 0.199;
  const tax = Math.max(0, gross - nonTaxable) * 0.1;
  return {
    nonTaxable,
    lines: [["Kontributet (19,9%)", contrib], ["Tatimi (10%)", tax]] as [string, number][],
    net: gross - contrib - tax,
  };
}

export default function SalaryCalculator() {
  const [place, setPlace] = useState<"kosove" | "lugina">("kosove");
  const [gross, setGross] = useState("800");
  const [secondary, setSecondary] = useState(false);
  const [rate, setRate] = useState("117.2");

  const isKs = place === "kosove";
  const g = parseFloat(gross.replace(/\./g, "").replace(",", ".")) || 0;
  const r = useMemo(() => (isKs ? kosovo(g, secondary) : serbia(g)), [isKs, g, secondary]);
  const cur = isKs ? "€" : "RSD";
  const money = (n: number) => `${n.toLocaleString("de-DE", { maximumFractionDigits: isKs ? 2 : 0, minimumFractionDigits: isKs ? 2 : 0 })} ${cur}`;
  const eurRate = parseFloat(rate.replace(",", ".")) || 0;

  return (
    <section className="tp-box overflow-hidden rounded-3xl">
      <div className="grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="p-6 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[.22em] text-[#f04b68]">Për punëtorët</p>
          <h1 className="tp-box-title mt-1 text-3xl font-black sm:text-4xl">Sa është paga neto?</h1>
          <p className="tp-box-text mt-2">Shkruaj pagën bruto dhe shih sa merr në dorë, sipas rregullave të vitit.</p>

          <div className="tp-seg mt-6 inline-flex gap-1 rounded-xl p-1" role="tablist" aria-label="Vendi">
            {([["kosove", "Kosovë"], ["lugina", "Luginë (Serbi)"]] as const).map(([k, l]) => (
              <button key={k} type="button" role="tab" aria-selected={place === k} onClick={() => { setPlace(k); setGross(k === "kosove" ? "800" : "100000"); }} className="rounded-lg px-4 py-2 text-sm font-bold transition">{l}</button>
            ))}
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">
              <span className="tp-box-text">Paga bruto mujore ({cur})</span>
              <input className={`${field} text-2xl font-black`} inputMode="decimal" value={gross} onChange={(e) => setGross(e.target.value)} />
            </label>
            {isKs ? (
              <label className="tp-mk-field flex items-center justify-between gap-3 rounded-xl border border-[#353940] bg-[#171A1F] p-3 text-sm font-semibold sm:col-span-2">
                Punëdhënës dytësor (puna e dytë)
                <input type="checkbox" checked={secondary} onChange={(e) => setSecondary(e.target.checked)} className="h-5 w-5 accent-[#D41C3D]" />
              </label>
            ) : (
              <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">
                <span className="tp-box-text">Kursi: 1 € = ? RSD (për krahasim)</span>
                <input className={field} inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} />
              </label>
            )}
          </div>
        </div>

        <div className="tp-trip-result border-t border-white/10 bg-[#101215] p-6 sm:p-8 lg:border-l lg:border-t-0">
          <p className="tp-box-text text-sm font-semibold">Paga neto (në dorë)</p>
          <p className="tp-box-title mt-1 text-5xl font-black tracking-tight">{money(Math.max(0, r.net))}</p>
          {!isKs && eurRate > 0 && <p className="tp-box-text mt-1 text-sm">≈ {(r.net / eurRate).toLocaleString("de-DE", { maximumFractionDigits: 0 })} €</p>}

          <ul className="mt-5 grid gap-2 text-sm">
            <li className="flex justify-between"><span className="tp-box-text">Paga bruto</span><b className="tp-box-title">{money(g)}</b></li>
            {r.lines.map(([l, v]) => (
              <li key={l} className="flex justify-between"><span className="tp-box-text">− {l}</span><b className="tp-box-title">{money(v)}</b></li>
            ))}
            <li className="flex justify-between border-t border-white/10 pt-2"><span className="tp-box-title font-bold">Neto</span><b className="text-[#16a34a]">{money(Math.max(0, r.net))}</b></li>
          </ul>

          <p className="tp-box-text mt-5 text-[11px] leading-relaxed">
            {isKs
              ? "Rregullat: pensioni 5% zbritet nga paga bruto; tatimi 0% deri 250 €, 8% deri 450 €, 10% mbi 450 € (te punëdhënësi dytësor 10%). Pa kontribute vullnetare shtesë."
              : `Rregullat: kontributet e punëtorit 19,9%; tatimi 10% mbi pjesën e pagës mbi ${("nonTaxable" in r ? (r as { nonTaxable: number }).nonTaxable : 0).toLocaleString("de-DE")} RSD (pjesa e patatueshme). Për punë me orar të plotë.`}{" "}
            Vlerësim informues, jo këshillë tatimore. Llogaritja përfundimtare bëhet nga punëdhënësi.
          </p>
        </div>
      </div>
    </section>
  );
}
