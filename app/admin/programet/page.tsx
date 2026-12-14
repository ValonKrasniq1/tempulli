"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";
import type { Program } from "../../../lib/programs";

const empty: Program = { slug: "", name: "", description: "", host: "", schedule: "", logo_url: null, color: "#D41C3D", sort_order: 0, active: true };
const slugify = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ë/g, "e").replace(/ç/g, "c").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

function ProgramCard({ p, isNew, onDone }: { p: Program; isNew?: boolean; onDone: () => void }) {
  const [f, setF] = useState<Program>(p);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const inp = "mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-black";

  async function logo(file?: File) {
    if (!file) return;
    setBusy(true);
    const ext = (file.name.split(".").pop() || "png").toLowerCase();
    const path = `programs/${f.slug || "program"}-${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("news-images").upload(path, file);
    setBusy(false);
    if (error) return setMsg({ ok: false, t: "Gabim: " + error.message });
    setF({ ...f, logo_url: supabase.storage.from("news-images").getPublicUrl(path).data.publicUrl });
  }

  async function save() {
    const slug = isNew ? slugify(f.slug || f.name) : f.slug;
    if (!f.name.trim() || slug.length < 2) return setMsg({ ok: false, t: "Shkruaj emrin e programit." });
    setBusy(true); setMsg(null);
    const row = { ...f, slug, name: f.name.trim(), sort_order: Number(f.sort_order) || 0, updated_at: new Date().toISOString() };
    const { error } = isNew ? await supabase.from("programs").insert(row) : await supabase.from("programs").update(row).eq("slug", p.slug);
    setBusy(false);
    if (error) return setMsg({ ok: false, t: "Gabim: " + error.message });
    setMsg({ ok: true, t: "U ruajt." });
    onDone();
    if (isNew) setF(empty);
  }

  async function remove() {
    if (!confirm(`Ta fshij programin "${p.name}"? Lajmet dhe videot mbeten, vetëm shkëputen nga programi.`)) return;
    const { error } = await supabase.from("programs").delete().eq("slug", p.slug);
    if (error) return setMsg({ ok: false, t: "Gabim: " + error.message });
    onDone();
  }

  return (
    <div className="rounded-2xl border-l-4 bg-white p-5 shadow-sm" style={{ borderColor: f.color }}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-lg font-extrabold" style={{ color: f.color }}>{isNew ? "+ Program i ri" : f.name}</p>
        {!isNew && (
          <div className="flex items-center gap-3 text-sm">
            <a href={`/programet/${p.slug}`} target="_blank" className="font-bold text-gray-500 underline">Shiko ↗</a>
            <label className="flex items-center gap-2 font-bold">
              <input type="checkbox" className="h-4 w-4 accent-[#d41c3d]" checked={f.active} onChange={(e) => setF({ ...f, active: e.target.checked })} /> Aktiv
            </label>
          </div>
        )}
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label className="text-xs font-bold text-gray-500">Emri<input className={inp} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
        <label className="text-xs font-bold text-gray-500">Prezantuesi (pa “me”)<input className={inp} placeholder="p.sh. Arta Krasniqi" value={f.host} onChange={(e) => setF({ ...f, host: e.target.value })} /></label>
        <label className="text-xs font-bold text-gray-500">Orari<input className={inp} placeholder="p.sh. Çdo ditë, 20:00" value={f.schedule} onChange={(e) => setF({ ...f, schedule: e.target.value })} /></label>
        <label className="text-xs font-bold text-gray-500 sm:col-span-2 lg:col-span-3">Përshkrimi<textarea rows={2} className={inp} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></label>
        {isNew && <label className="text-xs font-bold text-gray-500">Adresa (slug)<input className={inp} placeholder={slugify(f.name) || "emri-i-programit"} value={f.slug} onChange={(e) => setF({ ...f, slug: slugify(e.target.value) })} /></label>}
        <label className="text-xs font-bold text-gray-500">Ngjyra<input type="color" className="mt-1 block h-10 w-20 cursor-pointer rounded-lg border border-gray-200" value={f.color} onChange={(e) => setF({ ...f, color: e.target.value })} /></label>
        <label className="text-xs font-bold text-gray-500">Renditja<input type="number" className={inp} value={f.sort_order} onChange={(e) => setF({ ...f, sort_order: Number(e.target.value) })} /></label>
        <div className="text-xs font-bold text-gray-500">Logo (katror)
          <div className="mt-1 flex items-center gap-3">
            {f.logo_url && <img src={f.logo_url} alt="" className="h-10 w-10 rounded-lg object-cover" />}
            <label className="cursor-pointer rounded-lg border border-gray-200 px-3 py-2 text-black">{f.logo_url ? "Ndrysho" : "Ngarko"}<input type="file" accept="image/*" className="hidden" onChange={(e) => logo(e.target.files?.[0])} /></label>
            {f.logo_url && <button type="button" className="underline" onClick={() => setF({ ...f, logo_url: null })}>Hiq</button>}
          </div>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button disabled={busy} onClick={save} className="rounded-xl bg-[#d41c3d] px-5 py-2.5 text-sm font-extrabold text-white disabled:opacity-50">{busy ? "Duke ruajtur…" : isNew ? "Shto programin" : "Ruaj"}</button>
        {!isNew && <button onClick={remove} className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-bold text-red-600">Fshij</button>}
        {msg && <span className={`text-sm font-bold ${msg.ok ? "text-green-700" : "text-red-600"}`}>{msg.t}</span>}
      </div>
    </div>
  );
}

export default function ProgrametAdmin() {
  const [list, setList] = useState<Program[] | null>(null);
  const [err, setErr] = useState("");
  const load = useCallback(async () => {
    const { data, error } = await supabase.from("programs").select("*").order("sort_order", { ascending: true });
    if (error) setErr("Gabim: " + error.message + " (a e ke ekzekutuar SQL 36?)");
    setList((data as Program[]) || []);
  }, []);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-extrabold text-[#d41c3d]">Programet</h1>
        <p className="mt-1 text-sm text-gray-500">Plotëso prezantuesin, orarin dhe logon. Lajmet dhe videot i lidh me program te “Lajmet” dhe “Video Stories”.</p>
      </div>
      {err && <p className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{err}</p>}
      {list === null ? <p className="text-gray-400">Duke ngarkuar…</p> : list.map((p) => <ProgramCard key={p.slug + p.updated_at} p={p} onDone={load} />)}
      <ProgramCard p={empty} isNew onDone={load} />
    </div>
  );
}
