"use client";
/* Admin: Pamja e bardhe (Light / System) ON / OFF per gjithe faqen */
import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

import LineIcon from "../../../components/LineIcon";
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
      {msg && <p className="mt-4 rounded-xl bg-green-50 p-3 text-sm text-green-900">{msg}</p>}
    </div>
  );
}
