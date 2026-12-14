"use client";
/* Admin: Pamja e bardhe (Light / System) ON / OFF per gjithe faqen */
import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

import { HOME_BLOCKS } from "../../../lib/homeBlocks";
import LineIcon from "../../../components/LineIcon";
import { PROMO_DEFAULT } from "../../../components/PromoTiles";
export default function Page() {
  const [on, setOn] = useState<boolean | null>(null);
  const [jobs, setJobs] = useState<boolean | null>(null);
  const [market, setMarket] = useState<boolean | null>(null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    supabase
      .from("site_settings")
      .select("value")
      .eq("key", "theme_switch")
      .maybeSingle()
      .then(({ data }) => setOn((data as { value: string | null } | null)?.value !== "off"));
    supabase
      .from("site_settings")
      .select("value")
      .eq("key", "jobs")
      .maybeSingle()
      .then(({ data }) => setJobs((data as { value: string | null } | null)?.value !== "off"));
    supabase
      .from("site_settings")
      .select("value")
      .eq("key", "market")
      .maybeSingle()
      .then(({ data }) => setMarket((data as { value: string | null } | null)?.value !== "off"));
  }, []);

  async function saveFlag(key: "jobs" | "market", v: boolean) {
    const { error } = await supabase.from("site_settings").upsert({ key, value: v ? "on" : "off" }, { onConflict: "key" });
    if (error) return setMsg(error.message);
    try {
      sessionStorage.removeItem("tp-flags");
    } catch {}
    return true;
  }
  async function saveMarket(v: boolean) {
    if (!(await saveFlag("market", v))) return;
    setMarket(v);
    setMsg(v ? "✓ Shit–Bli u ndez: faqja /shit-bli dhe shpalljet e saj dalin përsëri." : "✓ Shit–Bli u fik: faqja /shit-bli nuk hapet më dhe linqet e saj fshihen nga platforma. Shpalljet ruhen.");
  }
  async function saveJobs(v: boolean) {
    if (!(await saveFlag("jobs", v))) return;
    setJobs(v);
    setMsg(v ? "✓ Punë u ndez: faqja /pune, linqet në meny dhe shpalljet e punës dalin përsëri." : "✓ Punë u fik: faqja /pune nuk hapet më dhe linqet e Punës fshihen nga e gjithë platforma. Shpalljet nuk fshihen, ruhen.");
  }

  async function save(v: boolean) {
    const { error } = await supabase.from("site_settings").upsert({ key: "theme_switch", value: v ? "on" : "off" }, { onConflict: "key" });
    if (error) return setMsg(error.message);
    setOn(v);
    try {
      sessionStorage.removeItem("tp-theme-on");
    } catch {}
    setMsg(v ? "✓ Pamja e bardhë u aktivizua. Lexuesit e shohin Light / System / Dark te menyja." : "✓ U fik. Faqja del vetëm e zezë dhe ndërprerësi nuk shfaqet.");
  }

  return (
    <div>
      <h1 className="text-3xl font-extrabold"><LineIcon name="contrast" /> Pamja & funksionet</h1>
      <p className="mt-1 text-gray-500">Vendos nëse lexuesit mund ta kalojnë faqen në pamje të bardhë. Ndryshimi duket te lexuesit brenda 10 minutave.</p>
      <div className="mt-6 flex items-center justify-between gap-4 rounded-2xl bg-white p-5 shadow-sm">
        <div>
          <p className="font-extrabold">Lejo pamjen e bardhë (Light / System)</p>
          <p className="text-sm text-gray-500">OFF = Tempulli dhe Tempulli Tech dalin vetëm të zeza.</p>
        </div>
        {on === null ? (
          <span className="text-sm text-gray-400">…</span>
        ) : (
          <button
            type="button"
            role="switch"
            aria-checked={on}
            onClick={() => save(!on)}
            className={`relative h-9 w-16 rounded-full transition-colors ${on ? "bg-green-600" : "bg-gray-300"}`}
          >
            <span className={`absolute top-1 h-7 w-7 rounded-full bg-white shadow transition-all ${on ? "left-8" : "left-1"}`} />
            <span className="sr-only">{on ? "ON" : "OFF"}</span>
          </button>
        )}
      </div>
      <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl bg-white p-5 shadow-sm">
        <div>
          <p className="font-extrabold"><LineIcon name="briefcase" /> Punë (ofertat e punës)</p>
          <p className="text-sm text-gray-500">OFF = faqja Punë mbyllet dhe linqet e saj fshihen nga menyja, footeri dhe ballina. Shpalljet ruhen dhe rikthehen kur e ndez prapë.</p>
        </div>
        {jobs === null ? (
          <span className="text-sm text-gray-400">…</span>
        ) : (
          <button
            type="button"
            role="switch"
            aria-checked={jobs}
            onClick={() => saveJobs(!jobs)}
            className={`relative h-9 w-16 shrink-0 rounded-full transition-colors ${jobs ? "bg-green-600" : "bg-gray-300"}`}
          >
            <span className={`absolute top-1 h-7 w-7 rounded-full bg-white shadow transition-all ${jobs ? "left-8" : "left-1"}`} />
            <span className="sr-only">{jobs ? "ON" : "OFF"}</span>
          </button>
        )}
      </div>
      <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl bg-white p-5 shadow-sm">
        <div>
          <p className="font-extrabold"><LineIcon name="bag" /> Shit–Bli (shpalljet e shitjes)</p>
          <p className="text-sm text-gray-500">OFF = faqja Shit–Bli mbyllet dhe linqet e saj fshihen nga menyja, footeri dhe ballina. Autosallonet mbeten. Shpalljet ruhen dhe rikthehen kur e ndez prapë.</p>
        </div>
        {market === null ? (
          <span className="text-sm text-gray-400">…</span>
        ) : (
          <button
            type="button"
            role="switch"
            aria-checked={market}
            onClick={() => saveMarket(!market)}
            className={`relative h-9 w-16 shrink-0 rounded-full transition-colors ${market ? "bg-green-600" : "bg-gray-300"}`}
          >
            <span className={`absolute top-1 h-7 w-7 rounded-full bg-white shadow transition-all ${market ? "left-8" : "left-1"}`} />
            <span className="sr-only">{market ? "ON" : "OFF"}</span>
          </button>
        )}
      </div>
      <HomeBlocksAdmin onMsg={setMsg} />
      <PromoAdmin onMsg={setMsg} />
      <TrendingAdmin onMsg={setMsg} />
      {msg && <p className="mt-4 rounded-xl bg-green-50 p-3 text-sm text-green-900">{msg}</p>}
    </div>
  );
}

/* Blloqet e ballines: on/off */
function HomeBlocksAdmin({ onMsg }: { onMsg: (m: string) => void }) {
  const [flags, setFlags] = useState<Record<string, boolean> | null>(null);
  useEffect(() => {
    supabase
      .from("site_settings")
      .select("key,value")
      .in("key", HOME_BLOCKS.map((b) => b.key))
      .then(({ data }) => {
        const out: Record<string, boolean> = {};
        for (const b of HOME_BLOCKS) {
          const row = ((data as { key: string; value: string | null }[]) || []).find((r) => r.key === b.key);
          out[b.key] = row ? row.value === "on" : b.def;
        }
        setFlags(out);
      });
  }, []);
  async function toggle(k: string) {
    if (!flags) return;
    const v = !flags[k];
    const { error } = await supabase.from("site_settings").upsert({ key: k, value: v ? "on" : "off" }, { onConflict: "key" });
    if (error) return onMsg(error.message);
    setFlags({ ...flags, [k]: v });
    onMsg("✓ Ballina u përditësua. Lexuesit e shohin ndryshimin kur e rifreskojnë faqen.");
  }
  return (
    <div className="mt-8">
      <h2 className="text-xl font-extrabold">Blloqet e ballinës</h2>
      <p className="mt-1 text-sm text-gray-500">Zgjidh çka shfaqet në ballinë. OFF = blloku fshihet; përmbajtja ruhet.</p>
      <div className="mt-3 grid gap-3">
        {HOME_BLOCKS.map((b) => (
          <div key={b.key} className="flex items-center justify-between gap-4 rounded-2xl bg-white p-5 shadow-sm">
            <div>
              <p className="font-extrabold">{b.label}</p>
              <p className="text-sm text-gray-500">{b.desc}</p>
            </div>
            {flags === null ? (
              <span className="text-sm text-gray-400">…</span>
            ) : (
              <button type="button" role="switch" aria-checked={flags[b.key]} aria-label={b.label} onClick={() => void toggle(b.key)} className={`relative h-9 w-16 shrink-0 rounded-full transition-colors ${flags[b.key] ? "bg-green-600" : "bg-gray-300"}`}>
                <span className={`absolute top-1 h-7 w-7 rounded-full bg-white shadow transition-all ${flags[b.key] ? "left-8" : "left-1"}`} />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* Shiriti "Trending" te Tempulli Tech */
const TREND_LISTS: [string, string, string, string][] = [
  ["info_trending", "TREND te Tempulli.info", "Kufiri\nRryma\nKurti\nSPAK\nDiaspora", "Shfaqet nën menynë e Tempullit."],
  ["lugina_trending", "TREND te Lugina", "Presheva\nBujanoci\nMedvegja\nKufiri", "Shfaqet nën menynë e Luginës (kërkon vetëm te lajmet e Luginës)."],
  ["sport_trending", "TREND te Tempulli Sport", "Kombëtarja\nSuperliga\nChampions League", "Shiriti blu te Sport (bosh = lajmet sportive më të lexuara)."],
  ["tech_trending", "Trending te Tempulli Tech", "iPhone 17 – testi ynë | /iphone-17-testi\nMashtrimi me SMS | /teknologji/tema/mashtrime", "Shiriti i gjelbër te Tech."],
];

function TrendingAdmin({ onMsg }: { onMsg: (m: string) => void }) {
  const [vals, setVals] = useState<Record<string, string> | null>(null);
  useEffect(() => {
    supabase.from("site_settings").select("key,value").in("key", TREND_LISTS.map((t) => t[0])).then(({ data }) => {
      const out: Record<string, string> = {};
      for (const r of (data as { key: string; value: string | null }[]) || []) out[r.key] = r.value || "";
      setVals(out);
    });
  }, []);
  async function save(key: string, label: string) {
    const { error } = await supabase.from("site_settings").upsert({ key, value: (vals?.[key] || "").trim() }, { onConflict: "key" });
    onMsg(error ? error.message : `✓ ${label} u ruajt.`);
  }
  return (
    <div className="mt-8 rounded-2xl bg-white p-5 shadow-sm">
      <h2 className="text-xl font-extrabold">Temat TREND</h2>
      <p className="mt-1 text-sm text-gray-500">Një temë për rresht (maks. 8). Vetëm <b>fjala</b> (p.sh. „Kufiri“) hap kërkimin për atë temë; ose <b>Teksti | /linku</b> për lidhje të caktuar. Te Tempulli, Lugina dhe Sport temat e tua dalin të parat, pjesa tjetër (deri në 6) <b>mbushet vetë me lajmet më të lexuara të 24 orëve</b>. Bosh = krejt automatike.</p>
      <div className="mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {TREND_LISTS.map(([key, label, ph, note]) => (
          <div key={key}>
            <p className="font-bold">{label}</p>
            <p className="text-xs text-gray-500">{note}</p>
            <textarea className="mt-2 w-full rounded-xl border p-3 font-mono text-sm" rows={6} value={vals?.[key] ?? ""} onChange={(e) => setVals({ ...(vals || {}), [key]: e.target.value })} placeholder={ph} />
            <button type="button" onClick={() => void save(key, label)} disabled={vals === null} className="mt-2 rounded-xl bg-[#d41c3d] px-4 py-2 text-sm font-bold text-white disabled:opacity-50">Ruaj</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function PromoAdmin({ onMsg }: { onMsg: (m: string) => void }) {
  const [mode, setMode] = useState("fallback");
  const [text, setText] = useState<string | null>(null);
  useEffect(() => {
    supabase.from("site_settings").select("key,value").in("key", ["promo_mode", "promo_tiles"]).then(({ data }) => {
      const rows = (data as { key: string; value: string | null }[]) || [];
      setMode(rows.find((r) => r.key === "promo_mode")?.value || "fallback");
      setText(rows.find((r) => r.key === "promo_tiles")?.value || PROMO_DEFAULT);
    });
  }, []);
  async function save() {
    const { error } = await supabase.from("site_settings").upsert([{ key: "promo_mode", value: mode }, { key: "promo_tiles", value: (text || "").trim() }], { onConflict: "key" });
    onMsg(error ? error.message : "✓ „Më shumë se lajme“ u ruajt.");
  }
  return (
    <div className="mt-8 rounded-2xl bg-white p-5 shadow-sm">
      <h2 className="text-xl font-extrabold">„Më shumë se lajme“ (kutitë nën meny)</h2>
      <p className="mt-1 text-sm text-gray-500">Blloku me kutia të klikueshme në ballinë, në vendin e Billboard-it. Një kuti për rresht (maks. 8): <b>Titulli | Nëntitulli | /linku | ikona</b>. Ikonat: live, pin, shop, pune, kalendar, kalkulator, vetura, telefon, shkarko, video, nafta, rryma, moti.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {[["fallback", "Vetëm kur s’ka reklamë Billboard"], ["always", "Gjithmonë (edhe nën reklamë)"], ["off", "Off – mos e shfaq"]].map(([v, l]) => (
          <button key={v} type="button" onClick={() => setMode(v)} className={`rounded-full border px-4 py-2 text-sm font-bold ${mode === v ? "border-[#d41c3d] bg-[#d41c3d] text-white" : "border-gray-200"}`}>{l}</button>
        ))}
      </div>
      <textarea className="mt-3 w-full rounded-xl border p-3 font-mono text-sm" rows={9} value={text ?? ""} onChange={(e) => setText(e.target.value)} />
      <div className="mt-2 flex gap-2">
        <button type="button" onClick={() => void save()} disabled={text === null} className="rounded-xl bg-[#d41c3d] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">Ruaj</button>
        <button type="button" onClick={() => setText(PROMO_DEFAULT)} className="rounded-xl border px-4 py-2.5 text-sm font-bold">Kthe kutitë fillestare</button>
      </div>
    </div>
  );
}
