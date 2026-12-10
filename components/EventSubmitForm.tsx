"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";
import { EVENT_CATEGORIES, EVENT_CITIES } from "../lib/events";

const inp = "w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-white outline-none placeholder:text-white/40 focus:border-[#D41C3D]";

export default function EventSubmitForm() {
  const [f, setF] = useState({ title: "", category: "Tech", city: "Prishtinë", venue: "", date: "", time: "18:00", url: "", organizer: "", price: "", description: "", contact: "", website: "" });
  const [state, setState] = useState<"" | "sending" | "done">("");
  const [err, setErr] = useState("");
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (f.website) return; // fushe e fshehur kunder robotave
    if (f.title.trim().length < 3) return setErr("Shkruaj emrin e eventit.");
    if (!f.date) return setErr("Zgjidh datën.");
    if (f.url && !/^https?:\/\//i.test(f.url.trim())) return setErr("Linku duhet të fillojë me https://");
    if (!f.contact.trim()) return setErr("Shkruaj një kontakt (email ose telefon) që ta konfirmojmë eventin.");
    const starts = new Date(`${f.date}T${f.time || "00:00"}`);
    if (Number.isNaN(starts.getTime()) || starts.getTime() < Date.now() - 86400000) return setErr("Data duhet të jetë sot ose më vonë.");
    setState("sending");
    const { error } = await supabase.from("events").insert({
      title: f.title.trim().slice(0, 140),
      category: f.category,
      city: f.city,
      venue: f.venue.trim().slice(0, 120) || null,
      starts_at: starts.toISOString(),
      url: f.url.trim() || null,
      organizer: f.organizer.trim().slice(0, 120) || null,
      price: f.price.trim().slice(0, 60) || null,
      description: f.description.trim().slice(0, 1500) || null,
      contact: f.contact.trim().slice(0, 120),
    });
    if (error) {
      setState("");
      return setErr(/relation|does not exist/i.test(error.message) ? "Kalendari po përgatitet. Provo pak më vonë." : "Nuk u dërgua. Provo përsëri.");
    }
    setState("done");
  }

  if (state === "done")
    return (
      <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
        <p className="text-lg font-extrabold">Faleminderit! ✓</p>
        <p className="mt-1 text-white/65">Eventi u dërgua. Del te kalendari pasi ta konfirmojë redaksia.</p>
        <Link href="/evente" className="mt-5 inline-flex rounded-full bg-[#D41C3D] px-5 py-2.5 text-sm font-bold text-white">Te kalendari i eventeve</Link>
      </div>
    );

  return (
    <form onSubmit={submit} className="mt-8 grid gap-3">
      <input className={inp} placeholder="Emri i eventit *" value={f.title} onChange={set("title")} maxLength={140} required />
      <div className="grid gap-3 sm:grid-cols-2">
        <select className={inp} value={f.category} onChange={set("category")} aria-label="Kategoria">
          {EVENT_CATEGORIES.map((c) => <option key={c} value={c} className="text-black">{c}</option>)}
        </select>
        <select className={inp} value={f.city} onChange={set("city")} aria-label="Qyteti">
          {EVENT_CITIES.map((c) => <option key={c} value={c} className="text-black">{c}</option>)}
        </select>
        <input className={inp} type="date" value={f.date} onChange={set("date")} aria-label="Data *" required />
        <input className={inp} type="time" value={f.time} onChange={set("time")} aria-label="Ora" />
      </div>
      <input className={inp} placeholder="Vendi (p.sh. ICK, Sheshi Skënderbeu)" value={f.venue} onChange={set("venue")} maxLength={120} />
      <input className={inp} placeholder="Organizatori" value={f.organizer} onChange={set("organizer")} maxLength={120} />
      <input className={inp} placeholder="Linku i eventit ose regjistrimit https://" value={f.url} onChange={set("url")} />
      <input className={inp} placeholder="Çmimi (p.sh. Falas, 10 €)" value={f.price} onChange={set("price")} maxLength={60} />
      <textarea className={`${inp} min-h-[110px]`} placeholder="Përshkrim i shkurtër" value={f.description} onChange={set("description")} maxLength={1500} />
      <input className={inp} placeholder="Kontakti juaj (email ose telefon) *, nuk publikohet" value={f.contact} onChange={set("contact")} maxLength={120} required />
      <input className="hidden" tabIndex={-1} autoComplete="off" value={f.website} onChange={set("website")} aria-hidden="true" />
      {err && <p className="text-sm font-semibold text-[#f04b68]">{err}</p>}
      <button disabled={state === "sending"} className="mt-2 rounded-full bg-[#D41C3D] px-6 py-3.5 font-bold text-white disabled:opacity-60">
        {state === "sending" ? "Duke dërguar…" : "Dërgo eventin"}
      </button>
    </form>
  );
}
