"use client";
/* Admin: Shërbime sot – Rryma sot dhe Nafta sot (dalin te /rryma, /nafta dhe në meny) */
import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";
import LineIcon from "../../../components/LineIcon";
import { EMPTY_SERVICES, SERVICE_KEYS, type ServicesData } from "../../../lib/services";
import type { NaftaSot } from "../../../lib/naftasot";

export default function Page() {
  const [s, setS] = useState<ServicesData>(EMPTY_SERVICES);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [auto, setAuto] = useState(false);
  const [sot, setSot] = useState<Record<string, boolean>>({ sot_moti: true, sot_nafta: true, sot_kufiri: true, sot_rryma: false });
  const [preview, setPreview] = useState<NaftaSot | null | "loading" | "error">("loading");

  useEffect(() => {
    supabase.from("site_settings").select("key,value").in("key", [...SERVICE_KEYS]).then(({ data }) => {
      const out = { ...EMPTY_SERVICES };
      for (const r of (data as { key: string; value: string | null }[]) || []) (out as unknown as Record<string, string>)[r.key] = r.value || "";
      setS(out);
    });
    supabase.from("site_settings").select("key,value").in("key", ["sot_moti", "sot_nafta", "sot_kufiri", "sot_rryma"]).then(({ data }) => {
      const rows = (data as { key: string; value: string | null }[]) || [];
      setSot((o) => {
        const n = { ...o };
        for (const r of rows) n[r.key] = r.value === "on";
        return n;
      });
    });
    supabase.from("site_settings").select("value").eq("key", "nafta_auto").maybeSingle().then(({ data }) => setAuto((data as { value?: string } | null)?.value === "on"));
    fetch("/api/naftasot")
      .then((r) => r.json())
      .then((d) => setPreview(d?.ok ? (d.data as NaftaSot) : "error"))
      .catch(() => setPreview("error"));
  }, []);

  async function toggleSot(k: string) {
    const next = !sot[k];
    setBusy(true);
    const { error } = await supabase.from("site_settings").upsert({ key: k, value: next ? "on" : "off" }, { onConflict: "key" });
    setBusy(false);
    if (error) return setMsg(error.message);
    setSot((o) => ({ ...o, [k]: next }));
    setMsg("✓ Paneli „Sot“ u përditësua. Ndryshimi del në faqe brenda 10 minutave.");
  }

  async function toggleAuto() {
    const next = !auto;
    setBusy(true);
    const { error } = await supabase.from("site_settings").upsert({ key: "nafta_auto", value: next ? "on" : "off" }, { onConflict: "key" });
    setBusy(false);
    if (error) return setMsg(error.message);
    setAuto(next);
    setMsg(next ? "✓ NaftaSot automatik u ndez. Çmimet dalin nga NaftaSot (me burim) brenda 1–2 minutave." : "✓ NaftaSot automatik u fik. Tani dalin çmimet që i shkruan ti.");
  }

  const set = (k: keyof ServicesData, v: string) => setS((o) => ({ ...o, [k]: v }));

  async function save(group: "rryma" | "nafta") {
    setBusy(true);
    setMsg("");
    const now = new Date().toISOString();
    const keys = SERVICE_KEYS.filter((k) => k.startsWith(group) && !k.endsWith("_updated"));
    const rows = [...keys.map((k) => ({ key: k, value: s[k].trim() })), { key: `${group}_updated`, value: now }];
    const { error } = await supabase.from("site_settings").upsert(rows, { onConflict: "key" });
    setBusy(false);
    if (error) return setMsg(error.message);
    set(`${group}_updated` as keyof ServicesData, now);
    setMsg(group === "rryma" ? "✓ Rryma sot u përditësua. Del në faqe brenda 1–2 minutave." : "✓ Çmimet e naftës u përditësuan. Dalin në faqe brenda 1–2 minutave.");
  }

  const field = "w-full rounded-xl border px-3 py-2.5 text-sm";
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold"><LineIcon name="sliders" /> Shërbime sot</h1>
        <p className="mt-1 text-gray-500">Përditëso Rryma sot dhe Nafta sot. Dalin te tempulli.info/rryma, /nafta dhe te paneli „Shërbime“ në meny.</p>
      </div>

      <section className="rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="text-xl font-extrabold"><LineIcon name="sliders" /> Paneli „Sot“ (meny dhe ballinë)</h2>
        <p className="mt-1 text-sm text-gray-500">Zgjidh cilat rreshta shfaqen. Kur i fik të gjithë, paneli fshihet.</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {([["sot_moti", "Moti"], ["sot_nafta", "Nafta sot"], ["sot_kufiri", "Kufiri live"], ["sot_rryma", "Rryma sot"]] as const).map(([k, label]) => (
            <div key={k} className="flex items-center justify-between rounded-xl border px-4 py-3">
              <span className="font-bold">{label}</span>
              <button type="button" role="switch" aria-checked={sot[k]} aria-label={label} disabled={busy} onClick={() => void toggleSot(k)} className={`relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-50 ${sot[k] ? "bg-green-600" : "bg-gray-300"}`}>
                <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${sot[k] ? "left-6" : "left-1"}`} />
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="text-xl font-extrabold"><LineIcon name="zap" /> Rryma sot</h2>
        <div className="mt-4 grid gap-3">
          <label className="grid gap-1 text-sm font-bold">Gjendja (shkurt)
            <input className={field} value={s.rryma_status} onChange={(e) => set("rryma_status", e.target.value)} placeholder="Pa ndërprerje  /  Ka ndërprerje në 6 zona" />
          </label>
          <div className="flex flex-wrap gap-2">
            {["Pa ndërprerje", "Ka ndërprerje të planifikuara"].map((v) => (
              <button key={v} type="button" onClick={() => set("rryma_status", v)} className="rounded-full border px-3 py-1 text-xs font-bold">{v}</button>
            ))}
          </div>
          <label className="grid gap-1 text-sm font-bold">Zonat dhe orari (një rresht për zonë)
            <textarea className={field} rows={6} value={s.rryma_text} onChange={(e) => set("rryma_text", e.target.value)} placeholder={"Prishtinë, lagjja Dardania – 09:00–14:00\nGjilan, fshati Livoç – 08:30–13:00"} />
          </label>
          <label className="grid gap-1 text-sm font-bold">Linku i burimit zyrtar (opsional)
            <input className={field} value={s.rryma_link} onChange={(e) => set("rryma_link", e.target.value)} placeholder="https://…" />
          </label>
          <button type="button" disabled={busy} onClick={() => void save("rryma")} className="w-fit rounded-xl bg-[#d41c3d] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">Ruaj Rryma sot</button>
        </div>
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="text-xl font-extrabold"><LineIcon name="flame" /> Nafta sot (€ për litër)</h2>
        <div className="mt-4 rounded-xl border p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-extrabold">NaftaSot automatik</p>
              <p className="text-xs text-gray-500">Kur është ndezur, mesataret e sotme merren nga feed-i zyrtar i NaftaSot (çelësi NAFTASOT_FEED_KEY në Vercel, rifreskim çdo 10 min) me „Burimi: NaftaSot“. Ndeze vetëm pasi të të japin leje.</p>
            </div>
            <button type="button" role="switch" aria-checked={auto} disabled={busy} onClick={() => void toggleAuto()} className={`relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-50 ${auto ? "bg-green-600" : "bg-gray-300"}`}>
              <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${auto ? "left-6" : "left-1"}`} />
            </button>
          </div>
          <div className="mt-3 rounded-lg bg-gray-50 p-3 text-sm">
            <p className="mb-1 text-xs font-bold uppercase tracking-wider text-gray-500">Parapamje – çka lexohet tani nga NaftaSot</p>
            {preview === "loading" ? (
              <p className="text-gray-500">Duke lexuar…</p>
            ) : preview === "error" || !preview ? (
              <p className="text-red-700">S’u lexuan dot çmimet nga NaftaSot tani. Nëse e ndez, mbeten çmimet manuale derisa leximi të punojë.</p>
            ) : (
              <p className="tabular-nums">
                Dizel <b>{preview.dizel} €</b> · Benzinë <b>{preview.benzine} €</b> · Gaz <b>{preview.gaz} €</b>
                {preview.dizelPremium && <> · Dizel Premium <b>{preview.dizelPremium} €</b></>}
                {preview.benzinePremium && <> · Benzinë Premium <b>{preview.benzinePremium} €</b></>}
                {preview.updated && <span className="text-gray-500"> · Përditësuar: {preview.updated}</span>}
              </p>
            )}
          </div>
        </div>
        <p className="mt-4 text-sm font-bold text-gray-500">{auto ? "Çmimet manuale (rezervë – përdoren nëse NaftaSot s’lexohet):" : "Çmimet manuale:"}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className="grid gap-1 text-sm font-bold">Dizel<input className={field} inputMode="decimal" value={s.nafta_dizel} onChange={(e) => set("nafta_dizel", e.target.value)} placeholder="1.56" /></label>
          <label className="grid gap-1 text-sm font-bold">Benzinë<input className={field} inputMode="decimal" value={s.nafta_benzine} onChange={(e) => set("nafta_benzine", e.target.value)} placeholder="1.49" /></label>
          <label className="grid gap-1 text-sm font-bold">Gaz (LPG)<input className={field} inputMode="decimal" value={s.nafta_gaz} onChange={(e) => set("nafta_gaz", e.target.value)} placeholder="0.79" /></label>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-bold">Burimi i çmimeve
            <input className={field} value={s.nafta_src_name} onChange={(e) => set("nafta_src_name", e.target.value)} placeholder="MINT" />
          </label>
          <label className="grid gap-1 text-sm font-bold">Linku i burimit (opsional)
            <input className={field} value={s.nafta_src_link} onChange={(e) => set("nafta_src_link", e.target.value)} placeholder="https://mint.rks-gov.net/…" />
          </label>
        </div>
        <label className="mt-3 grid gap-1 text-sm font-bold">Shënim (opsional)
          <input className={field} value={s.nafta_note} onChange={(e) => set("nafta_note", e.target.value)} placeholder="Çmimet maksimale të caktuara nga MINT" />
        </label>
        <button type="button" disabled={busy} onClick={() => void save("nafta")} className="mt-3 rounded-xl bg-[#d41c3d] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">Ruaj çmimet</button>
      </section>

      {msg && <p className="rounded-xl bg-green-50 p-3 text-sm text-green-900">{msg}</p>}
    </div>
  );
}
