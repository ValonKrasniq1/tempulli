"use client";

/* Kufiri sot – karta per cdo pike, ne te dy drejtimet, me kerkim, automjete/kamione,
   ⭐ te ruajturat dhe rifreskim automatik cdo 60 sekonda. */

import { useEffect, useMemo, useState } from "react";
import type { MpbRow } from "../lib/mpb";
import { type Crossing, mapsUrl, waitOf } from "../lib/border";

import LineIcon from "./LineIcon";
type Data = { mpb: { rows: MpbRow[]; updated: string | null } | null; crossings: Crossing[]; at: string };

const NEIGHBOR: Record<string, string> = {
  "bërnjak": "Serbi", "dheu i bardhë": "Serbi", "jarinje": "Serbi", "merdarë": "Serbi", "merdare": "Serbi", "muçibabë": "Serbi", "mutivodë": "Serbi",
  "glloboqicë": "Maqedoni e Veriut", "glloboçicë": "Maqedoni e Veriut", "hani i elezit": "Maqedoni e Veriut", "stançiq": "Maqedoni e Veriut",
  "kullë": "Mal i Zi", "kulla": "Mal i Zi",
  "qafë e morinës": "Shqipëri", "qafë e prushit": "Shqipëri", "vërmicë": "Shqipëri",
};
const COLORS: Record<string, string> = { "Kosovë": "#244AA5", "Serbi": "#C6363C", "Maqedoni e Veriut": "#D20000", "Mal i Zi": "#C40308", "Shqipëri": "#E41E20" };

// "06/12/2026 14:37:41" -> Date
function parseMpb(s: string | null) {
  const m = s?.match(/(\d{1,2})[./](\d{1,2})[./](\d{4})\s+(\d{1,2}):(\d{2})/);
  return m ? new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]), Number(m[4]), Number(m[5])) : null;
}
const p2 = (n: number) => String(n).padStart(2, "0");
// 06.12. 16:08 (pa AM/PM)
const shortTime = (d: Date | null) => (d ? `${p2(d.getDate())}.${p2(d.getMonth() + 1)}. ${p2(d.getHours())}:${p2(d.getMinutes())}` : "");

// "03-05" -> 5 (koha me e gjate e intervalit), "0" -> 0
function maxMin(v: string) {
  const n = (v || "").match(/\d+/g);
  return n ? Math.max(...n.map(Number)) : null;
}
// "03-05" -> "3–5"
function fmt(v: string) {
  const m = (v || "").match(/(\d+)\s*[-–]\s*(\d+)/);
  return m ? `${Number(m[1])}–${Number(m[2])}` : (v || "–").replace(/^0+(\d)/, "$1");
}

function Minutes({ v }: { v: string }) {
  const m = (v || "").match(/(\d+)\s*[-–]\s*(\d+)/);
  const txt = m ? `${Number(m[1])}–${Number(m[2])}` : (v || "–").replace(/^0+(\d)/, "$1");
  return (
    <span className="text-right">
      <span className="tp-wait block text-2xl font-black leading-none tabular-nums">{txt}<span className="ml-0.5 text-xs font-bold opacity-60">min</span></span>
    </span>
  );
}

function Chip({ c }: { c: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-bold">
      <span className="h-2.5 w-2.5 rounded-sm" style={{ background: COLORS[c] || "#888" }} aria-hidden="true" />
      {c}
    </span>
  );
}


const OFFICIAL = [
  { re: /bajakov|bregan|macelj|kroaci|hrvat/i, name: "HAK", url: "https://www.hak.hr/info/stanje-na-cestama/" },
  { re: /r[öo]szke|tompa|hungari|magyar/i, name: "Policia hungareze", url: "https://www.police.hu/hu/hirek-es-informaciok/hatarinfo" },
  { re: /horgo|batrov|presh|gradin|kelebij|serbi|srbij|meritë|merdar|jarinj|konçul/i, name: "AMSS", url: "https://www.amss.org.rs/" },
];
function officialOf(text: string) {
  return OFFICIAL.find((o) => o.re.test(text)) ?? { name: "Google Maps", url: "https://www.google.com/maps" };
}


/* Korridoret: renditja e kufijve nga nisja deri ne Kosove. */
const CORRIDORS = [
  { key: "hungari", from: "Gjermani · Austri", via: "përmes Hungarisë", steps: [{ label: "Hungari → Serbi", re: /horgo|tompa|kelebij/i }], entry: /merdar|jarinj|bërnjak|bernjak|dheu/i },
  { key: "kroaci", from: "Gjermani · Austri · Zvicër", via: "përmes Sllovenisë dhe Kroacisë", steps: [{ label: "Austri → Slloveni", re: /karavank|spielfeld/i }, { label: "Slloveni → Kroaci", re: /bregana/i }, { label: "Kroaci → Serbi", re: /batrov|bajakov/i }], entry: /merdar|jarinj|bërnjak|bernjak|dheu/i },
  { key: "bullgari", from: "Turqi · Bullgari", via: "përmes Serbisë", steps: [{ label: "Bullgari → Serbi", re: /gradin|kalotin/i }], entry: /merdar|dheu/i },
  { key: "greqi", from: "Greqi", via: "përmes Maqedonisë së Veriut", steps: [{ label: "Greqi → Maqedoni e Veriut", re: /evzon/i }], entry: /elezit/i },
  { key: "shqiperi", from: "Itali (traget) · Greqi", via: "përmes Shqipërisë", steps: [{ label: "Greqi → Shqipëri", re: /kakavi/i }], entry: /vërmic|vermic|morin/i },
  { key: "malizi", from: "Kroaci · Mal i Zi", via: "përmes Shqipërisë", steps: [{ label: "Mal i Zi → Shqipëri", re: /hotit/i }], entry: /vërmic|vermic|morin/i },
  { key: "presheve", from: "Maqedoni e Veriut", via: "përmes Preshevës", steps: [{ label: "Maqedoni e Veriut → Serbi", re: /presh|tabano/i }], entry: /dheu|merdar/i },
];

export default function BorderBoard({ initial }: { initial: Data }) {
  const [data, setData] = useState<Data>(initial);
  const [tab, setTab] = useState<"kosove" | "rruget" | "ruajtura">("kosove");
  const [corr, setCorr] = useState("hungari");
  const [q, setQ] = useState("");
  // Vetem vetura (kamionet u hoqen nga faqja)
  const truck = false;
  const [dir, setDir] = useState<"in" | "out">("in");
  const [fav, setFav] = useState<string[]>([]);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    try {
      setFav(JSON.parse(localStorage.getItem("tempulli-kufiri-fav") || "[]"));
    } catch {}
    const t = setInterval(async () => {
      setNow(Date.now());
      try {
        const r = await fetch("/api/kufiri", { cache: "no-store" });
        if (r.ok) setData(await r.json());
      } catch {}
    }, 60000);
    return () => clearInterval(t);
  }, []);

  function toggleFav(name: string) {
    const next = fav.includes(name) ? fav.filter((f) => f !== name) : [...fav, name];
    setFav(next);
    try {
      localStorage.setItem("tempulli-kufiri-fav", JSON.stringify(next));
    } catch {}
  }

  const updated = parseMpb(data.mpb?.updated || null);
  const stale = updated ? now - updated.getTime() > 90 * 60000 : false;
  const match = (s: string) => !q.trim() || s.toLowerCase().includes(q.trim().toLowerCase());

  const kos = useMemo(
    () => (data.mpb?.rows || []).map((r) => ({ ...r, other: NEIGHBOR[r.name.toLowerCase()] || "" })),
    [data.mpb]
  );
  const kosShown = kos.filter((r) => match(`${r.name} ${r.other}`) && (tab !== "ruajtura" || fav.includes(r.name)));

  const favRoads = data.crossings.filter((c) => fav.includes(c.name));
  const kosFav = kos.filter((r) => fav.includes(r.name)).length;

  // grupimi sipas shtetit fqinj dhe "me e shpejta tani"
  const groups = useMemo(() => {
    const m = new Map<string, typeof kosShown>();
    for (const r of kosShown) {
      const k = r.other || "Tjetër";
      m.set(k, [...(m.get(k) || []), r]);
    }
    const val = (r: (typeof kosShown)[number]) => maxMin(dir === "in" ? (truck ? r.truckIn : r.carIn) : truck ? r.truckOut : r.carOut) ?? 999;
    return [...m.entries()].map(([k, list]) => [k, [...list].sort((a, b) => val(a) - val(b))] as const).sort((a, b) => b[1].length - a[1].length);
  }, [kosShown, dir, truck]);
  const best = useMemo(() => {
    let out: { r: (typeof kos)[number]; v: string; n: number } | null = null;
    for (const r of kos) {
      const v = dir === "in" ? (truck ? r.truckIn : r.carIn) : truck ? r.truckOut : r.carOut;
      const n = maxMin(v);
      if (n !== null && (!out || n < out.n)) out = { r, v, n };
    }
    return out;
  }, [kos, dir, truck]);

  const StepRow = ({ c }: { c: Crossing }) => {
    const fresh = !!c.updated_at && now - new Date(c.updated_at).getTime() < 6 * 3600 * 1000;
    const w = fresh ? waitOf(c.wait_level) : null;
    const src = officialOf(`${c.name} ${c.route ?? ""}`);
    return (
      <li className="grid gap-3 px-4 py-3 sm:grid-cols-[1fr_auto] sm:items-center">
        <div className="flex items-start gap-2">
          <Star name={c.name} />
          <div>
            <p className="tp-box-title font-extrabold">{c.name}</p>
            <p className="tp-box-text text-xs">{c.route} · Burimi: {src.name}</p>
            {w ? (
              <p className="mt-1 text-xs font-bold" style={{ color: w.color }}>● {w.label}{c.updated_at ? ` · ${shortTime(new Date(c.updated_at))}` : ""}</p>
            ) : null}
            {c.note && <p className="tp-box-text mt-1 text-xs">{c.note}</p>}
          </div>
        </div>
        <div className="flex flex-wrap gap-2 sm:justify-end">
          <a href={src.url} target="_blank" rel="noopener noreferrer" className="tp-box-btn rounded-lg px-3 py-2 text-xs font-bold">Pritja te {src.name} ↗</a>
          {c.camera_url && (
            <a href={c.camera_url} target="_blank" rel="noopener noreferrer" className="tp-box-btn2 rounded-lg px-3 py-2 text-xs font-bold"><LineIcon name="camera" /> Kamera{c.camera_source ? ` · ${c.camera_source}` : ""} ↗</a>
          )}
          <a href={mapsUrl(c.maps_query)} target="_blank" rel="noopener noreferrer" className="tp-box-btn2 rounded-lg px-3 py-2 text-xs font-bold">Trafiku ↗</a>
        </div>
      </li>
    );
  };

  const Star = ({ name }: { name: string }) => (
    <button type="button" onClick={() => toggleFav(name)} aria-label={fav.includes(name) ? `Hiqe ${name} nga të ruajturat` : `Ruaje ${name}`} className="tp-star flex h-9 w-9 items-center justify-center rounded-full text-lg hover:bg-white/10" style={{ color: fav.includes(name) ? "#f5b400" : undefined }}>
      {fav.includes(name) ? "★" : "☆"}
    </button>
  );

  return (
    <div>
      {/* Permbledhja: me e shpejta tani */}
      {best && (
        <div className="tp-box grid gap-4 rounded-2xl p-5 sm:grid-cols-[1fr_auto] sm:items-center">
          <div>
            <p className="tp-box-text text-xs font-bold uppercase tracking-[.18em]">{dir === "in" ? "Më e shpejta për të hyrë" : "Më e shpejta për të dalë"}</p>
            <p className="tp-box-title mt-1 text-2xl font-black">
              {best.r.name} <span className="text-[#16a34a]">{fmt(best.v)} min</span>
            </p>
            <p className="tp-box-text mt-1 text-sm">drejt {best.r.other || "fqinjit"} · {updated ? `MPB, ora ${shortTime(updated)}` : "MPB"}</p>
          </div>
          <a href={mapsUrl(`${best.r.name} border crossing Kosovo`)} target="_blank" rel="noopener noreferrer" className="tp-box-btn rounded-xl px-5 py-3 text-center text-sm font-bold">Udhëzimet në hartë ↗</a>
        </div>
      )}

      {/* Skedat */}
      <div className="tp-seg mt-6 inline-flex max-w-full gap-1 overflow-x-auto rounded-xl p-1" role="tablist" aria-label="Pamja">
        {([["kosove", "Pikat e Kosovës"], ["rruget", "Korridoret"], ["ruajtura", `★ Të ruajturat${fav.length ? ` (${fav.length})` : ""}`]] as const).map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className="shrink-0 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-bold transition">
            {l}
          </button>
        ))}
      </div>

      {/* Filtrat: drejtimi, mjeti, kerkimi */}
      <div className="mt-4 grid gap-3 lg:grid-cols-[auto_1fr]">
        <div className="tp-seg inline-flex gap-1 rounded-xl p-1" role="tablist" aria-label="Drejtimi">
          {([["in", "Po vij në Kosovë"], ["out", "Po dal nga Kosova"]] as const).map(([k, l]) => (
            <button key={k} type="button" role="tab" aria-selected={dir === k} onClick={() => setDir(k)} className="flex-1 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-bold transition">
              {l}
            </button>
          ))}
        </div>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Kërko pikën ose shtetin…" aria-label="Kërko pikën kufitare" className="tp-search tp-mk-field rounded-xl border border-white/15 bg-transparent px-4 py-3 text-white outline-none focus:border-[#D41C3D]" />
      </div>

      {/* Pikat e Kosoves, sipas shtetit fqinj */}
      {tab !== "rruget" && (
        <section className="mt-8">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl font-extrabold">{dir === "in" ? "Hyrja në Kosovë" : "Dalja nga Kosova"}</h2>
            <p className="text-xs text-white/50">Burimi: MPB · {updated ? `ora ${shortTime(updated)}` : "pa orë"} · rifreskim çdo minutë</p>
          </div>
          {stale && <p className="tp-stale mb-4 rounded-xl bg-amber-500/15 px-4 py-3 text-sm font-semibold text-amber-300">MPB e ka përditësuar tabelën për herë të fundit më {shortTime(updated)}. Pritjet mund të kenë ndryshuar që atëherë.</p>}
          {!data.mpb ? (
            <p className="rounded-xl border border-white/10 p-5 text-white/60">
              Të dhënat e MPB nuk u hapën tani. Shikoji te <a href="https://mpb.rks-gov.net/" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#f04b68] underline">mpb.rks-gov.net</a>.
            </p>
          ) : kosShown.length === 0 ? (
            <p className="text-white/50">{tab === "ruajtura" ? "Kliko ☆ te një pikë që ta ruash këtu." : "Asgjë për këtë kërkim."}</p>
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {groups.map(([country, list]) => (
                <div key={country} className="tp-box overflow-hidden rounded-2xl">
                  <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
                    <p className="tp-box-title flex items-center gap-2 font-extrabold">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[country] || "#888" }} aria-hidden="true" />
                      {dir === "in" ? `Nga ${country}` : `Drejt ${country}`}
                    </p>
                    <span className="tp-box-text text-xs">{list.length} {list.length === 1 ? "pikë" : "pika"}</span>
                  </div>
                  <ul>
                    {list.map((r) => {
                      const v = dir === "in" ? (truck ? r.truckIn : r.carIn) : truck ? r.truckOut : r.carOut;
                      const queue = !truck ? (dir === "in" ? r.carQIn : r.carQOut) : "";
                      const m = maxMin(v);
                      const lvl = m === null ? "#8a8d94" : m <= 15 ? "#16a34a" : m <= 45 ? "#d97706" : "#dc2626";
                      return (
                        <li key={r.name} className="tp-line flex items-center gap-3 border-b border-white/5 px-3 py-2.5 last:border-0">
                          <Star name={r.name} />
                          <div className="min-w-0 flex-1">
                            <p className="tp-box-title truncate font-bold">{r.name}</p>
                            {queue && queue !== "0" ? <p className="tp-box-text text-xs">Kolona {queue} m</p> : null}
                          </div>
                          <span className="tp-wait rounded-lg px-2.5 py-1 text-right text-lg font-black tabular-nums" style={{ boxShadow: `inset 3px 0 0 ${lvl}` }}>
                            {fmt(v)}<span className="ml-0.5 text-[11px] font-bold opacity-60">min</span>
                          </span>
                          <a href={mapsUrl(`${r.name} border crossing Kosovo`)} target="_blank" rel="noopener noreferrer" aria-label={`${r.name} në hartë`} title="Hapë në hartë" className="tp-box-text flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/10">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 1 1 14 0C19 14.8 12 21 12 21Zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" /></svg>
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          )}
          <p className="mt-3 flex flex-wrap gap-4 text-xs text-white/50">
            <span><span className="mr-1 inline-block h-2 w-2 rounded-full bg-[#16a34a]" />deri 15 min</span>
            <span><span className="mr-1 inline-block h-2 w-2 rounded-full bg-[#d97706]" />15–45 min</span>
            <span><span className="mr-1 inline-block h-2 w-2 rounded-full bg-[#dc2626]" />mbi 45 min</span>
          </p>
        </section>
      )}

      {/* Korridoret drejt Kosoves */}
      {tab !== "kosove" && (
        <section className="mt-10">
          <div className="mb-4">
            <h2 className="text-xl font-extrabold">{tab === "ruajtura" ? "Pikat e ruajtura jashtë Kosovës" : "Korridoret drejt Kosovës"}</h2>
            <p className="mt-1 text-sm text-white/60">
              {tab === "ruajtura" ? "Pikat që i ke shënuar me ★." : "Zgjidh nga po vjen dhe shih kufijtë një pas një, deri në hyrje të Kosovës."}
            </p>
          </div>

          {tab !== "ruajtura" && (
            <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
              {CORRIDORS.map((k) => (
                <button key={k.key} type="button" onClick={() => setCorr(k.key)} className={`shrink-0 rounded-xl px-4 py-2.5 text-left text-sm font-bold ${corr === k.key ? "bg-[#D41C3D] text-white" : "border border-white/15 text-white/80"}`}>
                  <span className="block">{k.from}</span>
                  <span className={`block text-[11px] font-semibold ${corr === k.key ? "text-white/80" : "text-white/45"}`}>{k.via}</span>
                </button>
              ))}
            </div>
          )}

          {tab === "ruajtura" ? (
            favRoads.length === 0 && kosFav === 0 ? (
              <p className="text-white/50">Kliko ☆ te një pikë që ta ruash këtu.</p>
            ) : (
              <ol className="tp-box divide-y divide-white/10 rounded-2xl">
                {favRoads.map((c) => <StepRow key={c.id} c={c} />)}
              </ol>
            )
          ) : (
            (() => {
              const k = CORRIDORS.find((x) => x.key === corr) || CORRIDORS[0];
              const steps = k.steps
                .map((st) => ({ ...st, items: data.crossings.filter((c) => st.re.test(c.name) && match(`${c.name} ${c.route}`)) }))
                .filter((st) => st.items.length);
              const entry = kos.filter((r) => k.entry.test(r.name));
              return (
                <ol className="relative ml-3 border-l-2 border-dashed border-white/20 pl-6">
                  <li className="relative pb-6">
                    <span className="absolute -left-[33px] top-0 flex h-4 w-4 rounded-full border-2 border-white/40 bg-[#111]" />
                    <p className="text-xs font-bold uppercase tracking-wider text-white/45">Nisja</p>
                    <p className="font-extrabold">{k.from}</p>
                  </li>
                  {steps.map((st, n) => (
                    <li key={n} className="relative pb-6">
                      <span className="absolute -left-[35px] top-0 flex h-5 w-5 items-center justify-center rounded-full bg-[#D41C3D] text-[11px] font-black text-white">{n + 1}</span>
                      <p className="text-xs font-bold uppercase tracking-wider text-white/45">
                        {st.label}{st.items.length > 1 ? " · zgjidh njërën" : ""}
                      </p>
                      <ol className="tp-box mt-2 divide-y divide-white/10 rounded-2xl">
                        {st.items.map((c) => <StepRow key={c.id} c={c} />)}
                      </ol>
                    </li>
                  ))}
                  <li className="relative">
                    <span className="absolute -left-[35px] top-0 flex h-5 w-5 items-center justify-center rounded-full bg-[#16a34a] text-[11px] font-black text-white">✓</span>
                    <p className="text-xs font-bold uppercase tracking-wider text-white/45">Hyrja në Kosovë · live nga MPB</p>
                    {entry.length ? (
                      <ol className="tp-box mt-2 divide-y divide-white/10 rounded-2xl">
                        {entry.map((r) => (
                          <li key={r.name} className="flex items-center justify-between gap-3 px-4 py-3">
                            <div>
                              <p className="tp-box-title font-extrabold">{r.name}</p>
                              <p className="tp-box-text text-xs">Hyrje në Kosovë · MPB</p>
                            </div>
                            <Minutes v={truck ? r.truckIn : r.carIn} />
                          </li>
                        ))}
                      </ol>
                    ) : (
                      <p className="mt-1 text-sm text-white/50">Shih skedën “Kufijtë e Kosovës”.</p>
                    )}
                  </li>
                </ol>
              );
            })()
          )}
        </section>
      )}
      <section className="mt-12 rounded-2xl border border-white/10 p-6" aria-label="Burimet e të dhënave">
        <h2 className="text-lg font-extrabold">Burimet e të dhënave</h2>
        <p className="mt-2 text-sm leading-relaxed text-white/70">
          Tempulli nuk i mat vetë pritjet në kufi. Të dhënat i marrim nga burimet zyrtare më poshtë dhe i shfaqim ashtu siç i publikojnë ato,
          pa i ndryshuar. Nëse një e dhënë është e pasaktë ose e vonuar, ajo vjen nga burimi zyrtar – kontrollojeni edhe direkt te faqja e tyre.
        </p>
        <ul className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          {[
            ["Kufijtë e Kosovës (automatikisht, çdo 5 min)", "Ministria e Punëve të Brendshme / QKMK", "https://mpb.rks-gov.net/"],
            ["Serbia (Preshevë, Horgosh, Batrovc, Gradinë…)", "Auto-Moto Savez Srbije – AMSS", "https://www.amss.org.rs/"],
            ["Serbia – Policia kufitare", "Ministarstvo unutrašnjih poslova – MUP", "https://www.mup.gov.rs/"],
            ["Kroacia (Bajakovë, Bregana…)", "Hrvatski autoklub – HAK", "https://www.hak.hr/"],
            ["Hungaria (Röszke, Tompa…)", "Policia hungareze", "https://www.police.hu/"],
            ["Trafiku live në rrugë", "Google Maps", "https://www.google.com/maps"],
          ].map(([what, who, url]) => (
            <li key={url} className="rounded-xl border border-white/10 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-white/40">{what}</p>
              <a href={url} target="_blank" rel="noopener noreferrer" className="mt-1 block font-bold text-white hover:text-[#f04b68]">
                {who} ↗
              </a>
            </li>
          ))}
        </ul>
        <ul className="mt-4 space-y-1.5 text-xs leading-relaxed text-white/50">
          <li>• <b className="text-white/70">Kosova:</b> ora që shihni te çdo pikë është ora e përditësimit nga MPB, jo e jona.</li>
          <li>• <b className="text-white/70">Korridoret drejt Kosovës:</b> pritjet vijnë nga burimi zyrtar i shtetit ku ndodhet kufiri (AMSS, HAK, Policia hungareze). Te çdo pikë ka buton që ju çon direkt te burimi.</li>
          <li>• <b className="text-white/70">Kamerat:</b> hapen te faqja e institucionit që i menaxhon. Tempulli nuk i kontrollon dhe nuk garanton që punojnë në çdo moment.</li>
        </ul>
        <p className="mt-4 text-xs text-white/50">
          Pritjet ndryshojnë shpejt. Para nisjes kontrolloni burimin zyrtar.
        </p>
      </section>
    </div>
  );
}
