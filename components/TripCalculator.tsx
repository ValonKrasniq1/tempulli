"use client";
/* "Sa kushton rruga për në shtëpi?" – vegla për mërgimtarët.
   Distancat dhe kohët jane llogaritur me itinerare reale rrugore (OSRM / OpenStreetMap),
   pa pauza dhe pa pritje në kufi. Çmimin e karburantit e shkruan lexuesi vetë. */
import { useMemo, useState } from "react";
import Link from "next/link";
import { DESTINATIONS, ORIGINS } from "../lib/tripData";

type Toll = { country: string; what: string; url: string };
const T: Record<string, Toll> = {
  AT: { country: "Austri", what: "vinjetë", url: "https://www.asfinag.at/en/toll/vignette/" },
  HU: { country: "Hungari", what: "e-matricë", url: "https://nemzetiutdij.hu/en" },
  SI: { country: "Slloveni", what: "e-vinjetë", url: "https://evinjeta.dars.si/en" },
  HR: { country: "Kroaci", what: "pagesë në autostradë", url: "https://www.hac.hr/en" },
  RS: { country: "Serbi", what: "pagesë në autostradë", url: "https://www.putevi-srbije.rs/index.php/en/" },
  CH: { country: "Zvicër", what: "e-vinjetë", url: "https://via.admin.ch/shop/dashboard" },
  IT: { country: "Itali", what: "pagesë në autostradë", url: "https://www.autostrade.it/en/" },
  DK: { country: "Danimarkë", what: "ura Storebælt", url: "https://storebaelt.dk/en/" },
  SE: { country: "Suedi", what: "ura Øresund", url: "https://www.oresundsbron.com/en" },
  CZ: { country: "Çeki", what: "e-vinjetë", url: "https://edalnice.cz/en/" },
  SK: { country: "Sllovaki", what: "e-vinjetë", url: "https://eznamka.sk/en" },
  FR: { country: "Francë", what: "pagesë në autostradë", url: "https://www.autoroutes.fr/en/" },
};

const field = "tp-mk-field w-full rounded-xl border border-[#353940] bg-[#171A1F] p-3 text-white outline-none focus:border-[#D41C3D]";
const eur = (n: number) => n.toLocaleString("de-DE", { maximumFractionDigits: 0 }) + " €";
const hrs = (m: number) => `${Math.floor(m / 60)} orë${m % 60 ? ` ${m % 60} min` : ""}`;

export default function TripCalculator({ compact = false }: { compact?: boolean }) {
  const [origin, setOrigin] = useState("Mynih");
  const [dest, setDest] = useState("Prishtinë");
  const [cons, setCons] = useState("6.5");
  const [price, setPrice] = useState("1.75");
  const [people, setPeople] = useState("1");
  const [twoWay, setTwoWay] = useState(false);

  const o = ORIGINS.find((x) => x.city === origin) || ORIGINS[0];
  const r = useMemo(() => {
    const di = Math.max(0, DESTINATIONS.findIndex((x) => x.city === dest));
    const [km1, min] = o.d[di];
    const km = km1 * (twoWay ? 2 : 1);
    const litres = (km * (parseFloat(cons.replace(",", ".")) || 0)) / 100;
    const fuel = litres * (parseFloat(price.replace(",", ".")) || 0);
    const p = Math.max(1, parseInt(people) || 1);
    return { km, min, litres, fuel, perPerson: fuel / p, p };
  }, [o, dest, cons, price, people, twoWay]);

  const destName = dest;
  const maps = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(o.city + ", " + o.country)}&destination=${encodeURIComponent(destName + (DESTINATIONS.find((x) => x.city === destName)?.region === "Kosovë" ? ", Kosovë" : ", Serbi"))}&travelmode=driving`;

  return (
    <section className="tp-box overflow-hidden rounded-3xl">
      <div className="grid gap-0 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        {/* Hyrjet */}
        <div className="p-6 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[.22em] text-[#f04b68]">Për mërgimtarët</p>
          {compact ? <h2 className="tp-box-title mt-1 text-3xl font-black sm:text-4xl">Sa kushton rruga për në shtëpi?</h2> : <h1 className="tp-box-title mt-1 text-3xl font-black sm:text-4xl">Sa kushton rruga për në shtëpi?</h1>}
          {!compact && <p className="tp-box-text mt-2">Zgjidh nga niset dhe sa harxhon vetura. Llogaritja bëhet menjëherë.</p>}

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-semibold">
              <span className="tp-box-text">Nisja</span>
              <select className={field} value={origin} onChange={(e) => setOrigin(e.target.value)}>
                {[...new Set(ORIGINS.map((x) => x.country))].map((c) => (
                  <optgroup key={c} label={c}>
                    {ORIGINS.filter((x) => x.country === c).map((x) => <option key={x.city}>{x.city}</option>)}
                  </optgroup>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5 text-sm font-semibold">
              <span className="tp-box-text">Destinacioni</span>
              <select className={field} value={dest} onChange={(e) => setDest(e.target.value)}>
                {["Kosovë", "Lugina e Preshevës"].map((reg) => (
                  <optgroup key={reg} label={reg}>
                    {DESTINATIONS.filter((x) => x.region === reg).map((x) => <option key={x.city}>{x.city}</option>)}
                  </optgroup>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5 text-sm font-semibold">
              <span className="tp-box-text">Harxhimi (litra / 100 km)</span>
              <input className={field} inputMode="decimal" value={cons} onChange={(e) => setCons(e.target.value)} />
            </label>
            <label className="grid gap-1.5 text-sm font-semibold">
              <span className="tp-box-text">Çmimi i karburantit (€ / litër)</span>
              <input className={field} inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} />
            </label>
            <label className="grid gap-1.5 text-sm font-semibold">
              <span className="tp-box-text">Persona në veturë</span>
              <select className={field} value={people} onChange={(e) => setPeople(e.target.value)}>
                {[1, 2, 3, 4, 5].map((n) => <option key={n}>{n}</option>)}
              </select>
            </label>
            <label className="tp-mk-field flex items-center justify-between gap-3 self-end rounded-xl border border-[#353940] bg-[#171A1F] p-3 text-sm font-semibold">
              Vajtje-ardhje
              <input type="checkbox" checked={twoWay} onChange={(e) => setTwoWay(e.target.checked)} className="h-5 w-5 accent-[#D41C3D]" />
            </label>
          </div>
        </div>

        {/* Rezultati */}
        <div className="tp-trip-result border-t border-white/10 bg-[#101215] p-6 sm:p-8 lg:border-l lg:border-t-0">
          <p className="tp-box-text text-sm font-semibold">{o.city} → {destName}{twoWay ? " · vajtje-ardhje" : ""}</p>
          <p className="tp-box-title mt-1 text-5xl font-black tracking-tight">{eur(r.fuel)}</p>
          <p className="tp-box-text mt-1 text-sm">karburanti{r.p > 1 ? ` · ${eur(r.perPerson)} për person` : ""}</p>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/10 p-3">
              <p className="tp-box-title text-xl font-black">{r.km.toLocaleString("de-DE")} km</p>
              <p className="tp-box-text text-xs">{Math.round(r.litres)} litra</p>
            </div>
            <div className="rounded-xl border border-white/10 p-3">
              <p className="tp-box-title text-xl font-black">~{hrs(r.min)}</p>
              <p className="tp-box-text text-xs">në një drejtim, pa pauza</p>
            </div>
          </div>

          <p className="tp-box-title mt-5 text-sm font-extrabold">Pagesat e rrugës në itinerarin e zakonshëm</p>
          <ul className="mt-2 grid gap-1.5 text-sm">
            {o.tolls.map((k) => (
              <li key={k} className="flex items-center justify-between gap-2">
                <span className="tp-box-text">{T[k].country} · {T[k].what}</span>
                <a href={T[k].url} target="_blank" rel="noopener noreferrer nofollow" className="shrink-0 font-semibold text-[#f04b68] hover:underline">Çmimi zyrtar ↗</a>
              </li>
            ))}
          </ul>

          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            <a href={maps} target="_blank" rel="noopener noreferrer" className="tp-box-btn rounded-xl px-4 py-3 text-center text-sm font-bold">Itinerari në hartë ↗</a>
            <Link href="/kufiri" className="tp-box-btn2 rounded-xl px-4 py-3 text-center text-sm font-bold">Pritjet në kufi →</Link>
          </div>
          <p className="tp-box-text mt-4 text-[11px] leading-relaxed">
            Vlerësim i përafërt. Distancat janë llogaritur me itinerare rrugore nga OpenStreetMap. Koha s&apos;përfshin pauzat dhe pritjet në kufi. Rruga e zakonshme mund të ndryshojë.
          </p>
        </div>
      </div>
    </section>
  );
}
