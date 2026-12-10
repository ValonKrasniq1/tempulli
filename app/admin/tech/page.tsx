"use client";
/* Admin: Tempulli Tech – miratimi i partnereve + Tempulli+ (eventet dhe podcastet) */
import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";
import type { PlusItem, TechPartner } from "../../../lib/tech";

import LineIcon from "../../../components/LineIcon";
const inp = "w-full rounded-xl border border-gray-300 bg-white p-2.5 text-sm";

export default function Page() {
  const [partners, setPartners] = useState<TechPartner[]>([]);
  const [plus, setPlus] = useState<PlusItem[]>([]);
  const [msg, setMsg] = useState("");
  const [f, setF] = useState({ kind: "event", title: "", place: "", starts_at: "", url: "", image_url: "", description: "" });

  async function load() {
    const a = await supabase.from("tech_partners").select("*").order("created_at", { ascending: false });
    if (a.error) setMsg(a.error.message.includes("tech_partners") ? "Ekzekuto SQL 20 (20-tempulli-tech.sql) në Supabase." : a.error.message);
    setPartners((a.data as TechPartner[]) || []);
    const b = await supabase.from("tempulli_plus").select("*").order("created_at", { ascending: false });
    setPlus((b.data as PlusItem[]) || []);
  }
  useEffect(() => {
    load();
  }, []);

  async function upd(id: string, v: Partial<TechPartner>) {
    const { error } = await supabase.from("tech_partners").update(v).eq("id", id);
    if (error) return setMsg(error.message);
    load();
  }

  async function addPlus() {
    if (f.title.trim().length < 3) return setMsg("Shkruaj titullin.");
    if (f.url && !/^https:\/\//.test(f.url)) return setMsg("Linku duhet të fillojë me https://");
    if (f.image_url && !/^https:\/\//.test(f.image_url)) return setMsg("Linku i fotos duhet të fillojë me https://");
    const { error } = await supabase.from("tempulli_plus").insert({
      kind: f.kind,
      title: f.title.trim(),
      place: f.place.trim() || null,
      starts_at: f.starts_at ? new Date(f.starts_at).toISOString() : null,
      url: f.url.trim() || null,
      image_url: f.image_url.trim() || null,
      description: f.description.trim() || null,
    });
    if (error) return setMsg(error.message);
    setF({ ...f, title: "", place: "", starts_at: "", url: "", image_url: "", description: "" });
    setMsg("✓ U shtua. Del në ballinë te Tempulli+.");
    load();
  }
  async function delPlus(id: string) {
    if (!confirm("Ta fshij?")) return;
    await supabase.from("tempulli_plus").delete().eq("id", id);
    load();
  }

  const badge = (s: string) => (s === "approved" ? "bg-green-100 text-green-800" : s === "pending" ? "bg-amber-100 text-amber-800" : "bg-gray-200 text-gray-700");

  return (
    <div>
      <h1 className="text-3xl font-extrabold"><LineIcon name="dot" /> Tempulli Tech</h1>
      <p className="mt-1 text-gray-500">Partnerët (servise, mobile shop) dhe Tempulli+ (eventet, podcastet në ballinë).</p>
      {msg && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{msg}</p>}

      <h2 className="mt-8 text-xl font-extrabold">Partnerët</h2>
      <p className="text-sm text-gray-500">Miratoje vetëm pasi të verifikosh biznesin (thirr numrin ose kontrollo Instagram/Facebook).</p>
      <div className="mt-3 grid gap-3">
        {partners.length === 0 && <p className="text-gray-500">Ende s&apos;ka regjistrime.</p>}
        {partners.map((d) => (
          <div key={d.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm">
            <div>
              <p className="font-extrabold">
                {d.name} <span className={`ml-2 rounded-full px-2 py-0.5 text-xs font-bold ${badge(d.status)}`}>{d.status}</span>
                {d.featured && <span className="ml-2 rounded-full bg-green-600 px-2 py-0.5 text-xs font-bold text-white">★ i rekomanduar</span>}
              </p>
              <p className="text-sm text-gray-500">{d.kind} · <LineIcon name="pin" /> {d.address ? `${d.address}, ` : ""}{d.city} · <LineIcon name="phone" /> {d.phone}</p>
              {d.services && <p className="text-sm text-gray-600">{d.services}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {d.status !== "approved" && <button onClick={() => upd(d.id, { status: "approved" })} className="rounded-xl bg-green-600 px-4 py-2 text-sm font-bold text-white">Mirato</button>}
              {d.status !== "rejected" && <button onClick={() => upd(d.id, { status: "rejected" })} className="rounded-xl border px-4 py-2 text-sm font-bold">Refuzo</button>}
              {d.status === "approved" && (
                <>
                  <button onClick={() => upd(d.id, { featured: !d.featured })} className="rounded-xl border px-4 py-2 text-sm font-bold">{d.featured ? "Hiq ★" : "★ Rekomando"}</button>
                  <label className="flex items-center gap-1 text-sm">
                    Limit
                    <select value={d.product_limit ?? 10} onChange={(e) => upd(d.id, { product_limit: Number(e.target.value) })} className="rounded-lg border p-1.5">
                      {[10, 30, 60, 150].map((n) => <option key={n}>{n}</option>)}
                    </select>
                  </label>
                  <a href={`/teknologji/partneret/${d.slug}`} target="_blank" className="rounded-xl border px-4 py-2 text-sm font-bold">Shiko ↗</a>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      <h2 className="mt-10 text-xl font-extrabold">Tempulli+ (Eventet & Podcast)</h2>
      <p className="text-sm text-gray-500">Çdo gjë që shton këtu del në ballinë. Eventet zhduken vetë pasi të kalojë data.</p>
      <div className="mt-3 grid gap-2 rounded-2xl bg-white p-4 shadow-sm sm:grid-cols-2">
        <select className={inp} value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}>
          <option value="event">📅 Event</option>
          <option value="podcast">🎙️ Podcast</option>
        </select>
        <input className={inp} placeholder="Titulli" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
        <input className={inp} placeholder={f.kind === "event" ? "Vendi: p.sh. Sheshi Skënderbeu, Prishtinë" : "Të ftuarit / tema"} value={f.place} onChange={(e) => setF({ ...f, place: e.target.value })} />
        <input className={inp} type="datetime-local" value={f.starts_at} onChange={(e) => setF({ ...f, starts_at: e.target.value })} />
        <input className={inp} placeholder="Linku (YouTube, Spotify, biletat…) https://" value={f.url} onChange={(e) => setF({ ...f, url: e.target.value })} />
        <input className={inp} placeholder="Linku i fotos https://" value={f.image_url} onChange={(e) => setF({ ...f, image_url: e.target.value })} />
        <button onClick={addPlus} className="rounded-xl bg-[#D41C3D] px-4 py-2.5 text-sm font-bold text-white sm:col-span-2">+ Shto</button>
      </div>
      <div className="mt-3 grid gap-2">
        {plus.map((p) => (
          <div key={p.id} className="flex items-center justify-between gap-3 rounded-xl bg-white p-3 text-sm shadow-sm">
            <span>{p.kind === "event" ? <LineIcon name="calendar" /> : <LineIcon name="mic" />} <b>{p.title}</b> {p.place && `· ${p.place}`} {p.starts_at && `· ${new Date(p.starts_at).toLocaleString("sq-AL")}`}</span>
            <button onClick={() => delPlus(p.id)} className="rounded-lg border px-3 py-1.5 font-bold">Fshij</button>
          </div>
        ))}
      </div>
    </div>
  );
}
