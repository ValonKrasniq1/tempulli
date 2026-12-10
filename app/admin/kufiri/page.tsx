"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";
import { type Crossing, WAIT_LEVELS } from "../../../lib/border";

export default function BorderAdminPage() {
  const [rows, setRows] = useState<Crossing[]>([]);
  const [msg, setMsg] = useState("");

  async function load() {
    const { data, error } = await supabase.from("border_crossings").select("*").order("sort_order");
    if (error) return setMsg("Ekzekuto SQL-në 17 (kufiri sot) në Supabase që të aktivizohet kjo faqe.");
    setRows((data as Crossing[]) || []);
  }
  useEffect(() => {
    void load();
  }, []);

  async function save(c: Crossing, patch: Partial<Crossing>) {
    setRows((r) => r.map((x) => (x.id === c.id ? { ...x, ...patch } : x)));
    await supabase.from("border_crossings").update({ ...patch, updated_at: new Date().toISOString() }).eq("id", c.id);
    void load();
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-3xl font-black text-gray-950">Kufiri sot</h1>
        <p className="mt-1 text-gray-500">
          Kliko pritjen për secilën pikë – ruhet menjëherë dhe del te <a href="/kufiri" target="_blank" className="font-bold text-[#d41c3d]">tempulli.info/kufiri</a> me orën e përditësimit.
        </p>
      </div>
      {msg && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{msg}</p>}
      {rows.map((c) => (
        <div key={c.id} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-lg font-extrabold text-gray-950">{c.name}</p>
            <p className="text-sm text-gray-500">
              {c.route}
              {c.updated_at ? ` · ${new Date(c.updated_at).toLocaleString("sq-AL", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}` : ""}
            </p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {WAIT_LEVELS.map((w) => (
              <button
                key={w.level}
                type="button"
                onClick={() => save(c, { wait_level: w.level })}
                className="rounded-lg px-3 py-2 text-sm font-bold"
                style={c.wait_level === w.level ? { background: w.color, color: "#fff" } : { border: "1px solid #e5e7eb", color: "#374151" }}
              >
                {w.label}
              </button>
            ))}
            <button type="button" onClick={() => save(c, { wait_level: null })} className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-bold text-gray-400">
              Pa të dhëna
            </button>
          </div>
          <input
            defaultValue={c.note || ""}
            onBlur={(e) => e.target.value !== (c.note || "") && save(c, { note: e.target.value.trim() || null })}
            placeholder="Shënim (opsional), p.sh. 'Kolona e gjatë për veturat me targa të huaja'"
            className="mt-3 w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-800 outline-none focus:border-[#d41c3d]"
          />
          <div className="mt-2 grid gap-2 md:grid-cols-[2fr_1fr]">
            <input
              defaultValue={c.camera_url || ""}
              onBlur={(e) => e.target.value.trim() !== (c.camera_url || "") && save(c, { camera_url: e.target.value.trim() || null })}
              placeholder="Linku i kamerës publike (opsional), p.sh. faqja e kamerës te AMSS / MUP"
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-800 outline-none focus:border-[#d41c3d]"
            />
            <input
              defaultValue={c.camera_source || ""}
              onBlur={(e) => e.target.value.trim() !== (c.camera_source || "") && save(c, { camera_source: e.target.value.trim() || null })}
              placeholder="Burimi i kamerës (p.sh. AMSS)"
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-800 outline-none focus:border-[#d41c3d]"
            />
          </div>
        </div>
      ))}
    </div>
  );
}
