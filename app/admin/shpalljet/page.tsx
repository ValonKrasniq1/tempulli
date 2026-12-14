"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";
import { ALL_CITIES, JOB_TYPES, CATEGORY_NAMES } from "../../../lib/marketplace";

import LineIcon from "../../../components/LineIcon";
type Listing = {
  id: string;
  kind: "jobs" | "market";
  title: string;
  description: string;
  category: string;
  city: string;
  price: number | null;
  contact_phone: string;
  contact_email?: string | null;
  expires_at?: string | null;
  image_paths: string[];
  status: "pending" | "approved" | "rejected";
  created_at: string;
  is_premium?: boolean | null;
  job_type?: string | null;
  remote?: boolean | null;
};
type Status = "all" | Listing["status"];
type Kind = "all" | Listing["kind"];

export default function AdminShpalljet() {
  const [items, setItems] = useState<Listing[]>([]);
  const [nowMs] = useState(() => Date.now());
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("pending");
  const [kind, setKind] = useState<Kind>("all");
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data: auth, error: authError } = await supabase.auth.getUser();
      if (authError || auth.user?.app_metadata?.role !== "admin") {
        setAuthorized(false);
        setItems([]);
        throw new Error("Qasja lejohet vetëm për administratorin.");
      }
      setAuthorized(true);
      const { data, error: dbError } = await supabase
        .from("marketplace_listings")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500);
      if (dbError) throw dbError;
      setItems((data ?? []) as Listing[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gabim gjatë ngarkimit.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { queueMicrotask(() => void load()); }, [load]);

  const counts = useMemo(() => ({
    all: items.length,
    pending: items.filter(x => x.status === "pending").length,
    approved: items.filter(x => x.status === "approved").length,
    rejected: items.filter(x => x.status === "rejected").length,
  }), [items]);

  const filtered = useMemo(() => items.filter(x => {
    if (status !== "all" && x.status !== status) return false;
    if (kind !== "all" && x.kind !== kind) return false;
    const q = query.trim().toLowerCase();
    return !q || [x.title, x.description, x.category, x.city, x.contact_phone, x.contact_email || ""]
      .some(s => s.toLowerCase().includes(q));
  }), [items, status, kind, query]);

  async function updateStatus(item: Listing, next: "approved" | "rejected") {
    if (busyId || !authorized) return;
    if (!window.confirm(`${next === "approved" ? "Mirato" : "Refuzo"} shpalljen “${item.title}”?`)) return;
    setBusyId(item.id); setError(""); setNotice("");
    try {
      const { data: auth } = await supabase.auth.getUser();
      if (auth.user?.app_metadata?.role !== "admin") throw new Error("Sesioni admin ka skaduar.");
      const { data, error: dbError } = await supabase.from("marketplace_listings")
        .update({ status: next, updated_at: new Date().toISOString() })
        .eq("id", item.id).select("id,status").single();
      if (dbError) throw dbError;
      if (!data) throw new Error("Ndryshimi nuk u konfirmua.");
      setItems(current => current.map(x => x.id === item.id ? { ...x, status: next } : x));
      setNotice(next === "approved" ? "Shpallja u miratua." : "Shpallja u refuzua.");
    } catch (e) { setError(e instanceof Error ? e.message : "Veprimi dështoi."); }
    finally { setBusyId(null); }
  }

  // Afati: +30 dite nga sot (ose nga afati, nese s'ka kaluar)
  async function extend(item: Listing) {
    const from = item.expires_at && Date.parse(item.expires_at) > Date.now() ? Date.parse(item.expires_at) : Date.now();
    const expires_at = new Date(from + 30 * 864e5).toISOString();
    const { error } = await supabase.from("marketplace_listings").update({ expires_at }).eq("id", item.id);
    if (error) return alert(error.message);
    setItems(current => current.map(x => x.id === item.id ? { ...x, expires_at } : x));
  }

  // Premium: del ne krye te faqes Pune (pas pageses me kontakt)
  async function togglePremium(item: Listing) {
    const is_premium = !item.is_premium;
    const { error } = await supabase.from("marketplace_listings").update({ is_premium }).eq("id", item.id);
    if (error) return alert(/column|schema/i.test(error.message) ? "Ekzekuto SQL 30 në Supabase (30-pune-premium-lloji.sql)." : error.message);
    setItems(current => current.map(x => x.id === item.id ? { ...x, is_premium } : x));
  }

  async function remove(item: Listing) {
    if (busyId || !authorized) return;
    if (!window.confirm(`Fshije përgjithmonë shpalljen “${item.title}”?`)) return;
    setBusyId(item.id); setError(""); setNotice("");
    try {
      const { data: auth } = await supabase.auth.getUser();
      if (auth.user?.app_metadata?.role !== "admin") throw new Error("Sesioni admin ka skaduar.");
      const { data, error: dbError } = await supabase.from("marketplace_listings")
        .delete().eq("id", item.id).select("id").single();
      if (dbError) throw dbError;
      if (!data) throw new Error("Fshirja nuk u konfirmua.");
      setItems(current => current.filter(x => x.id !== item.id));
      setNotice("Shpallja u fshi.");
    } catch (e) { setError(e instanceof Error ? e.message : "Fshirja dështoi."); }
    finally { setBusyId(null); }
  }

  const labels = { pending: "Në pritje", approved: "Publikuar", rejected: "Refuzuar" };
  return <div className="space-y-6 pb-12">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div><p className="text-xs font-bold uppercase tracking-widest text-gray-500">TEMPULLI CMS</p>
        <h1 className="mt-2 text-3xl font-extrabold text-[#d41c3d]">Shpalljet</h1>
        <p className="mt-2 text-sm text-gray-500">Menaxhimi i ofertave të punës dhe shpalljeve Shit-Bli.</p>
      </div>
      <button onClick={() => void load()} disabled={loading || !!busyId} className="rounded-xl border bg-white px-5 py-3 text-sm font-bold disabled:opacity-50">↻ Rifresko</button>
    </div>
    {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
    {notice && <p role="status" className="rounded-xl bg-green-50 p-4 text-sm text-green-700">{notice}</p>}
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {([ ["all", "Gjithsej", counts.all], ["pending", "Në pritje", counts.pending], ["approved", "Publikuar", counts.approved], ["rejected", "Refuzuar", counts.rejected] ] as const).map(([key,label,count]) =>
        <button key={key} onClick={() => setStatus(key)} className={`rounded-2xl border bg-white p-5 text-left ${status === key ? "border-[#d41c3d] ring-1 ring-[#d41c3d]" : "border-gray-200"}`}>
          <p className="text-xs font-bold text-gray-500">{label}</p><p className="mt-2 text-3xl font-extrabold">{count}</p>
        </button>)}
    </div>
    <div className="flex flex-wrap gap-3 rounded-2xl border bg-white p-4">
      <input type="search" placeholder="Kërko shpallje..." value={query} onChange={e => setQuery(e.target.value)} className="min-w-0 flex-1 rounded-xl border px-4 py-3 text-sm" />
      <select value={kind} onChange={e => setKind(e.target.value as Kind)} className="rounded-xl border px-4 py-3 text-sm">
        <option value="all">Punë dhe Shit-Bli</option><option value="jobs">Vetëm Punë</option><option value="market">Vetëm Shit-Bli</option>
      </select>
    </div>
    {loading ? <div className="rounded-2xl bg-white p-12 text-center">Duke ngarkuar...</div>
      : !authorized ? <div className="rounded-2xl bg-white p-12 text-center">Nuk ke qasje.</div>
      : filtered.length === 0 ? <div className="rounded-2xl bg-white p-12 text-center text-gray-500">Nuk ka shpallje për këtë filtër.</div>
      : <div className="space-y-4">{filtered.map(item => <article key={item.id} className="rounded-2xl border bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="mb-2 flex flex-wrap gap-2 text-xs font-extrabold">
              <span className="rounded-full bg-gray-100 px-3 py-1">{item.kind === "jobs" ? "PUNË" : "SHIT-BLI"}</span>
              <span className="rounded-full bg-amber-50 px-3 py-1 text-amber-700">{labels[item.status]}</span>
            </div>
            <h2 className="break-words text-xl font-extrabold">{item.title}</h2>
            <p className="mt-2 text-sm text-gray-500">{item.category} · {item.city} · {new Date(item.created_at).toLocaleDateString("sq-AL")}</p>
            {item.expires_at && <p className={`mt-1 text-sm font-bold ${Date.parse(item.expires_at) > nowMs ? "text-gray-600" : "text-red-600"}`}><LineIcon name="calendar" /> {Date.parse(item.expires_at) > nowMs ? "Skadon" : "Ka skaduar"}: {new Date(item.expires_at).toLocaleDateString("sq-AL")}</p>}
            {item.price !== null && <p className="mt-2 font-bold text-[#d41c3d]">{Number(item.price).toLocaleString("de-DE")} €</p>}
          </div>
          <button onClick={() => setExpanded(expanded === item.id ? null : item.id)} className="rounded-xl border px-4 py-2 text-sm font-bold">{expanded === item.id ? "Mbyll" : "Detajet"}</button>
        </div>
        {expanded === item.id && <div className="mt-4 space-y-3 border-t pt-4">
          <p className="whitespace-pre-wrap break-words text-sm leading-7">{item.description}</p>
          <p className="text-sm"><strong>Kontakt:</strong> {[item.contact_phone, item.contact_email].filter(Boolean).join(" · ")}</p>
          {item.image_paths?.map(path => {
            const { data } = supabase.storage.from("marketplace-images").getPublicUrl(path);
            return <a key={path} href={data.publicUrl} target="_blank" rel="noopener noreferrer" className="mr-4 inline-block text-sm font-bold text-[#d41c3d] underline">Shiko fotografinë</a>;
          })}
        </div>}
        {editing === item.id && <EditListing item={item} onCancel={() => setEditing(null)} onSaved={(x) => { setItems(current => current.map(y => y.id === x.id ? x : y)); setEditing(null); setNotice("✓ Shpallja u ndryshua."); }} />}
        <div className="mt-5 flex flex-wrap gap-2 border-t pt-4">
          {item.status !== "approved" && <button disabled={!!busyId} onClick={() => void updateStatus(item,"approved")} className="rounded-xl bg-green-700 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">✓ Mirato</button>}
          {item.status !== "rejected" && <button disabled={!!busyId} onClick={() => void updateStatus(item,"rejected")} className="rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">Refuzo</button>}
          <button disabled={!!busyId} onClick={() => setEditing(editing === item.id ? null : item.id)} className="rounded-xl border border-[#d41c3d] px-5 py-2.5 text-sm font-bold text-[#d41c3d]">✎ Ndrysho</button>
          <button disabled={!!busyId} onClick={() => void extend(item)} className="rounded-xl border px-5 py-2.5 text-sm font-bold">+30 ditë afat</button>
          {item.kind === "jobs" && (
            <button disabled={!!busyId} onClick={() => void togglePremium(item)} className={`rounded-xl px-5 py-2.5 text-sm font-bold ${item.is_premium ? "bg-amber-400 text-black" : "border border-amber-400 text-amber-600"}`}>
              {item.is_premium ? "★ Premium (hiqe)" : "☆ Bëje Premium"}
            </button>
          )}
          <button disabled={!!busyId} onClick={() => void remove(item)} className="rounded-xl border border-red-200 px-5 py-2.5 text-sm font-bold text-red-600 disabled:opacity-50">Fshij</button>
          {item.status === "approved" && <Link href={`/shpallje/${item.id}`} target="_blank" className="rounded-xl border px-5 py-2.5 text-sm font-bold">Shiko publikimin ↗</Link>}
        </div>
      </article>)}</div>}
    <p className="text-xs text-gray-500">Shfaqen maksimumi 500 shpallje. Fshirja e shpalljes nuk i fshin automatikisht fotografitë nga Storage.</p>
  </div>;
}

/* Ndryshimi i shpalljes nga admini: teksti, kategoria, qyteti, paga/cmimi, kontakti, afati dhe fotot */
function EditListing({ item, onSaved, onCancel }: { item: Listing; onSaved: (x: Listing) => void; onCancel: () => void }) {
  const [f, setF] = useState({
    title: item.title,
    description: item.description,
    category: item.category,
    city: item.city,
    price: item.price === null ? "" : String(item.price),
    contact_phone: item.contact_phone || "",
    contact_email: item.contact_email || "",
    expires: item.expires_at ? item.expires_at.slice(0, 10) : "",
    image_paths: item.image_paths || [],
    job_type: item.job_type || "",
    remote: item.remote ? "1" : "",
  });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");
  const set = (k: keyof typeof f, v: string | string[]) => setF((o) => ({ ...o, [k]: v }));
  const field = "w-full rounded-xl border px-3 py-2.5 text-sm";
  const cats = CATEGORY_NAMES[item.kind].includes(item.category) ? CATEGORY_NAMES[item.kind] : [item.category, ...CATEGORY_NAMES[item.kind]];
  const cities = ALL_CITIES.includes(item.city) ? ALL_CITIES : [item.city, ...ALL_CITIES];

  async function save() {
    if (f.title.trim().length < 3) return setErr("Titulli është shumë i shkurtër.");
    if (!f.contact_phone.trim() && !f.contact_email.trim()) return setErr("Vendos telefonin ose emailin.");
    setSaving(true);
    setErr("");
    const patch = {
      title: f.title.trim(),
      description: f.description.trim(),
      category: f.category,
      city: f.city,
      price: f.price.trim() === "" ? null : Number(f.price),
      contact_phone: f.contact_phone.trim(),
      contact_email: f.contact_email.trim() || null,
      expires_at: f.expires ? new Date(`${f.expires}T23:59:00`).toISOString() : null,
      image_paths: f.image_paths,
      ...(item.kind === "jobs" ? { job_type: f.job_type || null, remote: !!f.remote } : {}),
    };
    const { error } = await supabase.from("marketplace_listings").update(patch).eq("id", item.id);
    setSaving(false);
    if (error) return setErr(error.message);
    onSaved({ ...item, ...patch });
  }

  return (
    <div className="mt-4 grid gap-3 border-t pt-4">
      <label className="grid gap-1 text-sm font-bold">Titulli<input className={field} value={f.title} onChange={(e) => set("title", e.target.value)} /></label>
      <label className="grid gap-1 text-sm font-bold">Përshkrimi<textarea className={field} rows={6} value={f.description} onChange={(e) => set("description", e.target.value)} /></label>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="grid gap-1 text-sm font-bold">Kategoria
          <select className={field} value={f.category} onChange={(e) => set("category", e.target.value)}>{cats.map((c) => <option key={c}>{c}</option>)}</select>
        </label>
        <label className="grid gap-1 text-sm font-bold">Qyteti
          <select className={field} value={f.city} onChange={(e) => set("city", e.target.value)}>{cities.map((c) => <option key={c}>{c}</option>)}</select>
        </label>
        <label className="grid gap-1 text-sm font-bold">{item.kind === "jobs" ? "Paga (€/muaj)" : "Çmimi (€)"}<input className={field} type="number" min="0" value={f.price} onChange={(e) => set("price", e.target.value)} /></label>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="grid gap-1 text-sm font-bold">Telefoni<input className={field} type="tel" value={f.contact_phone} onChange={(e) => set("contact_phone", e.target.value)} /></label>
        <label className="grid gap-1 text-sm font-bold">Emaili<input className={field} type="email" value={f.contact_email} onChange={(e) => set("contact_email", e.target.value)} /></label>
        {item.kind === "jobs" && (
          <>
            <label className="grid gap-1 text-sm font-bold">Lloji i punës
              <select className={field} value={f.job_type} onChange={(e) => set("job_type", e.target.value)}>
                <option value="">—</option>
                {JOB_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
            <label className="flex items-center gap-2 self-end pb-3 text-sm font-bold">
              <input type="checkbox" checked={!!f.remote} onChange={(e) => set("remote", e.target.checked ? "1" : "")} className="h-5 w-5 accent-[#d41c3d]" /> Në distancë
            </label>
          </>
        )}
        <label className="grid gap-1 text-sm font-bold">Afati (bosh = pa afat)<input className={field} type="date" value={f.expires} onChange={(e) => set("expires", e.target.value)} /></label>
      </div>
      {f.image_paths.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {f.image_paths.map((path) => (
            <div key={path} className="relative h-24 w-24 overflow-hidden rounded-xl border bg-gray-50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={supabase.storage.from("marketplace-images").getPublicUrl(path).data.publicUrl} alt="" className="h-full w-full object-contain" />
              <button type="button" onClick={() => set("image_paths", f.image_paths.filter((p) => p !== path))} className="absolute right-1 top-1 rounded-full bg-red-600 px-2 text-xs font-bold text-white" aria-label="Hiq foton">✕</button>
            </div>
          ))}
        </div>
      )}
      {err && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{err}</p>}
      <div className="flex gap-2">
        <button type="button" disabled={saving} onClick={() => void save()} className="rounded-xl bg-[#d41c3d] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">{saving ? "Duke ruajtur…" : "Ruaj ndryshimet"}</button>
        <button type="button" onClick={onCancel} className="rounded-xl border px-5 py-2.5 text-sm font-bold">Anulo</button>
      </div>
    </div>
  );
}
