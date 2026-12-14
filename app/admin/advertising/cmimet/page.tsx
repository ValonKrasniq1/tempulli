"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "../../../../lib/supabase";
import { AD_POSITIONS } from "../../../../lib/adPositions";

type Price = { position: string; price_7: number; price_30: number; active: boolean };
type Reach = { days: number; daily_home: number; daily_all: number; clicks_30: Record<string, number> };
const SITEWIDE = new Set(["sidebar", "sticky-mobile"]);
const fmt = (n: number) => Math.round(n).toLocaleString("sq-AL");

// Vetem per adminin – klientet nuk i shohin keto numra
function ReachTable({ positions }: { positions: string[] }) {
  const [reach, setReach] = useState<Reach | null | false>(null);
  function load() {
    if (reach) return;
    supabase.rpc("get_ad_reach").then(({ data, error }) => setReach(error || !data ? false : (data as Reach)));
  }
  return (
    <details className="rounded-2xl bg-white p-6 shadow-sm" onToggle={(e) => (e.currentTarget as HTMLDetailsElement).open && load()}>
      <summary className="cursor-pointer select-none font-extrabold">📊 Shikimet e përafërta për pozicion <span className="text-xs font-semibold text-gray-400">(vetëm për ty – klientët nuk i shohin)</span></summary>
      {reach === null ? <p className="mt-3 text-sm text-gray-400">Duke ngarkuar…</p> : reach === false ? (
        <p className="mt-3 text-sm text-red-600">Nuk u ngarkuan (a e ke ekzekutuar SQL 35?)</p>
      ) : (
        <>
          <p className="mt-2 text-xs text-gray-500">Mesatarja nga {reach.days} ditët e fundit me të dhëna. Ballina: ≈ {fmt(reach.daily_home)} vizita/ditë · I gjithë portali: ≈ {fmt(reach.daily_all)} vizita/ditë.</p>
          <table className="mt-3 w-full text-sm">
            <thead><tr className="text-left text-xs uppercase text-gray-500"><th className="pb-2">Pozicioni</th><th className="pb-2 text-right">7 ditë</th><th className="pb-2 text-right">30 ditë</th><th className="pb-2 text-right">Klikime (30 ditë)</th></tr></thead>
            <tbody className="divide-y divide-gray-100">
              {positions.map((k) => {
                const d = SITEWIDE.has(k) ? reach.daily_all : reach.daily_home;
                return (
                  <tr key={k}>
                    <td className="py-2 font-bold">{AD_POSITIONS.find((a) => a.key === k)?.title || k}</td>
                    <td className="py-2 text-right tabular-nums">≈ {fmt(d * 7)}</td>
                    <td className="py-2 text-right tabular-nums">≈ {fmt(d * 30)}</td>
                    <td className="py-2 text-right tabular-nums">{fmt(reach.clicks_30?.[k] || 0)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </>
      )}
    </details>
  );
}

type Settings = { enabled: boolean; beneficiary: string; iban: string; bank: string; note: string };

export default function CmimetPage() {
  const [prices, setPrices] = useState<Price[] | null>(null);
  const [s, setS] = useState<Settings | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      supabase.from("ad_prices").select("position,price_7,price_30,active"),
      supabase.from("ad_shop_settings").select("enabled,beneficiary,iban,bank,note").eq("id", 1).maybeSingle(),
    ]).then(([p, st]) => {
      if (p.error || st.error) setMsg({ ok: false, t: "Gabim: " + (p.error || st.error)!.message + " (a e ke ekzekutuar SQL 33?)" });
      const have = (p.data as Price[]) || [];
      setPrices(AD_POSITIONS.filter((a, i, all) => a.live && all.findIndex((b) => b.key === a.key) === i).map((a) => have.find((x) => x.position === a.key) || { position: a.key, price_7: 0, price_30: 0, active: false }));
      setS((st.data as Settings) || { enabled: false, beneficiary: "", iban: "", bank: "", note: "" });
    });
  }, []);

  const setP = (k: string, patch: Partial<Price>) => setPrices((l) => l!.map((x) => (x.position === k ? { ...x, ...patch } : x)));

  async function save() {
    if (!prices || !s) return;
    if (s.enabled && !s.iban.trim()) return setMsg({ ok: false, t: "Shkruaj IBAN-in para se ta aktivizosh shërbimin." });
    setSaving(true); setMsg(null);
    const now = new Date().toISOString();
    const [a, b] = await Promise.all([
      supabase.from("ad_prices").upsert(prices.map((p) => ({ ...p, price_7: Number(p.price_7) || 0, price_30: Number(p.price_30) || 0, updated_at: now }))),
      supabase.from("ad_shop_settings").update({ ...s, iban: s.iban.replace(/\s+/g, " ").trim().toUpperCase(), updated_at: now }).eq("id", 1),
    ]);
    setSaving(false);
    const e = a.error || b.error;
    setMsg(e ? { ok: false, t: "Gabim: " + e.message } : { ok: true, t: "U ruajt." });
  }

  const input = "w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-[#d41c3d]";
  if (!prices || !s) return <p className="text-gray-400">Duke ngarkuar…</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-6 shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-[#d41c3d]">Çmimet e reklamave</h1>
          <p className="mt-1 text-sm text-gray-500">Çmimi për 7 dhe 30 ditë. Periudhat e tjera llogariten vetë (blloqe 30-ditore + javë, kurrë më shtrenjtë se muaji).</p>
        </div>
        <Link href="/admin/advertising/kerkesat" className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-bold">← Kërkesat</Link>
      </div>

      <section className="rounded-2xl bg-white p-6 shadow-sm">
        <label className="flex items-center justify-between gap-4">
          <span><b className="block">Reklamat online (self-service)</b><span className="text-sm text-gray-500">Kur është OFF, faqja /reklamo/krijo nuk pranon porosi.</span></span>
          <button type="button" onClick={() => setS({ ...s, enabled: !s.enabled })} className={`relative h-8 w-14 shrink-0 rounded-full transition ${s.enabled ? "bg-green-600" : "bg-gray-300"}`}>
            <span className={`absolute top-1 h-6 w-6 rounded-full bg-white transition ${s.enabled ? "left-7" : "left-1"}`} />
          </button>
        </label>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          <label className="text-sm font-bold">Përfituesi<input className={input + " mt-1"} value={s.beneficiary} onChange={(e) => setS({ ...s, beneficiary: e.target.value })} /></label>
          <label className="text-sm font-bold">IBAN<input className={input + " mt-1 font-mono"} value={s.iban} placeholder="XK05 …" onChange={(e) => setS({ ...s, iban: e.target.value })} /></label>
          <label className="text-sm font-bold">Banka<input className={input + " mt-1"} value={s.bank} onChange={(e) => setS({ ...s, bank: e.target.value })} /></label>
          <label className="text-sm font-bold md:col-span-3">Shënim në faturë (opsional)<input className={input + " mt-1"} value={s.note} onChange={(e) => setS({ ...s, note: e.target.value })} /></label>
        </div>
      </section>

      <section className="overflow-x-auto rounded-2xl bg-white p-6 shadow-sm">
        <table className="w-full min-w-[560px] text-sm">
          <thead><tr className="text-left text-xs uppercase text-gray-500"><th className="pb-2">Pozicioni</th><th className="pb-2">7 ditë (€)</th><th className="pb-2">30 ditë (€)</th><th className="pb-2 text-center">Në shitje</th></tr></thead>
          <tbody className="divide-y divide-gray-100">
            {prices.map((p) => (
              <tr key={p.position}>
                <td className="py-2.5 pr-3 font-bold">{AD_POSITIONS.find((a) => a.key === p.position)?.title || p.position}</td>
                <td className="py-2.5 pr-3"><input type="number" min={0} step="0.5" className={input} value={p.price_7} onChange={(e) => setP(p.position, { price_7: e.target.value as unknown as number })} /></td>
                <td className="py-2.5 pr-3"><input type="number" min={0} step="0.5" className={input} value={p.price_30} onChange={(e) => setP(p.position, { price_30: e.target.value as unknown as number })} /></td>
                <td className="py-2.5 text-center"><input type="checkbox" className="h-5 w-5 accent-[#d41c3d]" checked={p.active} onChange={(e) => setP(p.position, { active: e.target.checked })} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <ReachTable positions={prices.map((p) => p.position)} />

      <div className="flex items-center gap-3">
        <button onClick={save} disabled={saving} className="rounded-xl bg-[#d41c3d] px-6 py-3 font-extrabold text-white disabled:opacity-60">{saving ? "Duke ruajtur…" : "Ruaj ndryshimet"}</button>
        {msg && <span className={`text-sm font-bold ${msg.ok ? "text-green-700" : "text-red-600"}`}>{msg.t}</span>}
      </div>
    </div>
  );
}
