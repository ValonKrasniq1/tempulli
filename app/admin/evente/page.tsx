"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";
import { EVENT_CATEGORIES, EVENT_CITIES } from "../../../lib/events";

import LineIcon from "../../../components/LineIcon";
const inp = "w-full rounded-xl border border-gray-300 bg-white p-2.5 text-sm";
type Ev = { id: string; title: string; category: string; city: string; venue: string | null; starts_at: string; url: string | null; image_url: string | null; description: string | null; organizer: string | null; price: string | null; contact: string | null; status: "pending" | "approved" | "rejected"; featured: boolean };
const blank = { title: "", category: "Tech", city: "Prishtinë", venue: "", date: "", time: "18:00", url: "", image_url: "", organizer: "", price: "", description: "" };

export default function AdminEvents() {
  const [tab, setTab] = useState<"pending" | "approved" | "rejected">("pending");
  const [list, setList] = useState<Ev[]>([]);
  const [counts, setCounts] = useState({ pending: 0, approved: 0, rejected: 0 });
  const [f, setF] = useState({ ...blank });
  const [editId, setEditId] = useState<string | null>(null);
  const [msg, setMsg] = useState("");

  async function load() {
    const { data, error } = await supabase.from("events").select("*").order("starts_at", { ascending: true }).limit(500);
    if (error) return setMsg(/relation|does not exist/i.test(error.message) ? "Ekzekuto SQL 25 (25-evente-dhe-geekroom.sql) në Supabase." : error.message);
    const all = (data as Ev[]) || [];
    setCounts({ pending: all.filter((e) => e.status === "pending").length, approved: all.filter((e) => e.status === "approved").length, rejected: all.filter((e) => e.status === "rejected").length });
    setList(all);
  }
  useEffect(() => { load(); }, []);

  async function setStatus(e: Ev, status: Ev["status"]) {
    await supabase.from("events").update({ status }).eq("id", e.id);
    load();
  }
  async function toggleFeatured(e: Ev) {
    await supabase.from("events").update({ featured: !e.featured }).eq("id", e.id);
    load();
  }
  async function remove(e: Ev) {
    if (!window.confirm(`Ta fshij përgjithmonë "${e.title}"?`)) return;
    await supabase.from("events").delete().eq("id", e.id);
    load();
  }
  function edit(e: Ev) {
    const d = new Date(e.starts_at);
    const pad = (n: number) => String(n).padStart(2, "0");
    setEditId(e.id);
    setF({ title: e.title, category: e.category, city: e.city, venue: e.venue || "", date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, time: `${pad(d.getHours())}:${pad(d.getMinutes())}`, url: e.url || "", image_url: e.image_url || "", organizer: e.organizer || "", price: e.price || "", description: e.description || "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function save() {
    if (f.title.trim().length < 3 || !f.date) return setMsg("Emri dhe data duhen.");
    if (f.url && !/^https?:\/\//i.test(f.url)) return setMsg("Linku duhet të fillojë me https://");
    if (f.image_url && !/^https:\/\//i.test(f.image_url)) return setMsg("Foto: linku duhet të fillojë me https://");
    const row = {
      title: f.title.trim(), category: f.category, city: f.city, venue: f.venue.trim() || null,
      starts_at: new Date(`${f.date}T${f.time || "00:00"}`).toISOString(),
      url: f.url.trim() || null, image_url: f.image_url.trim() || null, organizer: f.organizer.trim() || null,
      price: f.price.trim() || null, description: f.description.trim() || null,
    };
    const { error } = editId ? await supabase.from("events").update(row).eq("id", editId) : await supabase.from("events").insert({ ...row, status: "approved" });
    if (error) return setMsg(error.message);
    setMsg(editId ? "✓ U ruajt." : "✓ Eventi u shtua dhe u publikua.");
    setF({ ...blank }); setEditId(null); load();
  }

  const shown = list.filter((e) => e.status === tab);
  const set = (k: keyof typeof blank) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });

  return (
    <div>
      <h1 className="text-3xl font-extrabold"><LineIcon name="calendar" /> Eventet</h1>
      <p className="mt-1 text-gray-500">Kalendari publik te <a href="/evente" target="_blank" className="font-semibold text-[#d41c3d] underline">tempulli.info/evente</a>. Eventet që propozojnë lexuesit presin miratimin tënd.</p>
      {msg && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{msg}</p>}

      <div className="mt-5 grid gap-2 rounded-2xl bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <input className={`${inp} sm:col-span-2`} placeholder="Emri i eventit *" value={f.title} onChange={set("title")} />
        <select className={inp} value={f.category} onChange={set("category")}>{EVENT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        <select className={inp} value={f.city} onChange={set("city")}>{EVENT_CITIES.map((c) => <option key={c}>{c}</option>)}</select>
        <input className={inp} type="date" value={f.date} onChange={set("date")} />
        <input className={inp} type="time" value={f.time} onChange={set("time")} />
        <input className={`${inp} sm:col-span-2`} placeholder="Vendi" value={f.venue} onChange={set("venue")} />
        <input className={`${inp} sm:col-span-2`} placeholder="Organizatori" value={f.organizer} onChange={set("organizer")} />
        <input className={inp} placeholder="Çmimi (Falas / 10 €)" value={f.price} onChange={set("price")} />
        <input className={inp} placeholder="Linku https://" value={f.url} onChange={set("url")} />
        <input className={`${inp} sm:col-span-2 lg:col-span-4`} placeholder="Linku i fotos https:// (opsional)" value={f.image_url} onChange={set("image_url")} />
        <textarea className={`${inp} min-h-[80px] sm:col-span-2 lg:col-span-4`} placeholder="Përshkrimi" value={f.description} onChange={set("description")} />
        <div className="flex gap-2 sm:col-span-2 lg:col-span-4">
          <button onClick={save} className="rounded-xl bg-green-600 px-5 py-2.5 text-sm font-bold text-white">{editId ? "Ruaj ndryshimet" : "+ Shto dhe publiko"}</button>
          {editId && <button onClick={() => { setEditId(null); setF({ ...blank }); }} className="rounded-xl border px-5 py-2.5 text-sm font-bold">Anulo</button>}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {(["pending", "approved", "rejected"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`rounded-full px-4 py-2 text-sm font-bold ${tab === t ? "bg-[#d41c3d] text-white" : "bg-white text-gray-700 shadow-sm"}`}>
            {t === "pending" ? "Presin miratim" : t === "approved" ? "Të publikuara" : "Të refuzuara"} ({counts[t]})
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-2">
        {shown.length === 0 && <p className="rounded-xl bg-white p-4 text-sm text-gray-500 shadow-sm">Asnjë event këtu.</p>}
        {shown.map((e) => (
          <div key={e.id} className="rounded-xl bg-white p-4 text-sm shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-bold">{e.featured && <LineIcon name="star" className="mr-1 text-amber-500" />}{e.title}</p>
                <p className="text-gray-500">{new Date(e.starts_at).toLocaleString("de-DE", { dateStyle: "medium", timeStyle: "short" })} · {e.category} · {[e.venue, e.city].filter(Boolean).join(", ")}{e.organizer ? ` · ${e.organizer}` : ""}</p>
                {e.contact && <p className="text-gray-500">Kontakti: {e.contact}</p>}
                {e.url && <a href={e.url} target="_blank" rel="noopener noreferrer" className="text-[#d41c3d] underline">{e.url}</a>}
              </div>
              <div className="flex flex-wrap gap-2">
                {e.status !== "approved" && <button onClick={() => setStatus(e, "approved")} className="rounded-lg bg-green-600 px-3 py-1.5 font-bold text-white">Mirato</button>}
                {e.status !== "rejected" && <button onClick={() => setStatus(e, "rejected")} className="rounded-lg border px-3 py-1.5 font-bold">Refuzo</button>}
                {e.status === "approved" && <button onClick={() => toggleFeatured(e)} className="rounded-lg border px-3 py-1.5 font-bold">{e.featured ? "Hiq veçimin" : <><LineIcon name="star" /> Veço</>}</button>}
                <button onClick={() => edit(e)} className="rounded-lg border px-3 py-1.5 font-bold">Ndrysho</button>
                <button onClick={() => remove(e)} className="rounded-lg border px-3 py-1.5 font-bold text-red-600">Fshi</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
