"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "../../../../lib/supabase";
import { AD_POSITIONS } from "../../../../lib/adPositions";

type Req = {
  id: string; order_no: string; position: string; business_name: string; phone: string; email: string;
  link_url: string | null; image_url: string; mobile_image_url: string | null; start_date: string; end_date: string;
  days: number; price: number; status: "pending" | "approved" | "rejected"; paid_at: string | null; banner_id: number | null; created_at: string;
};

const FILTERS = [
  { k: "open", l: "Për t’u kryer" },
  { k: "live", l: "Të publikuara" },
  { k: "rejected", l: "Të refuzuara" },
  { k: "all", l: "Të gjitha" },
] as const;
const title = (k: string) => AD_POSITIONS.find((p) => p.key === k)?.title || k;
const eur = (n: number) => `${Number(n).toFixed(2).replace(".", ",")} €`;

function badge(r: Req) {
  if (r.status === "rejected") return ["Refuzuar", "bg-gray-100 text-gray-600"];
  if (r.banner_id) return ["Publikuar", "bg-green-100 text-green-700"];
  if (r.status === "approved") return ["Miratuar · pret pagesën", "bg-blue-100 text-blue-700"];
  if (r.paid_at) return ["Paguar · pret miratimin", "bg-purple-100 text-purple-700"];
  return ["E re", "bg-amber-100 text-amber-800"];
}

type Edit = Pick<Req, "business_name" | "phone" | "email" | "link_url" | "image_url" | "mobile_image_url" | "start_date" | "end_date" | "price">;

async function uploadImg(file: File) {
  const ext = (file.type.split("/")[1] || "jpg").replace("jpeg", "jpg");
  const path = `uploads/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("ad-requests").upload(path, file, { contentType: file.type });
  if (error) throw new Error(error.message);
  return supabase.storage.from("ad-requests").getPublicUrl(path).data.publicUrl;
}

function EditForm({ r, onDone }: { r: Req; onDone: (msg?: string) => void }) {
  const [e, setE] = useState<Edit>({
    business_name: r.business_name, phone: r.phone, email: r.email, link_url: r.link_url, image_url: r.image_url,
    mobile_image_url: r.mobile_image_url, start_date: r.start_date, end_date: r.end_date, price: r.price,
  });
  const [busy, setBusy] = useState(false);
  const inp = "w-full rounded-lg border border-gray-200 px-3 py-2 text-sm";

  async function img(kind: "image_url" | "mobile_image_url", f?: File) {
    if (!f) return;
    setBusy(true);
    try { const u = await uploadImg(f); setE((x) => ({ ...x, [kind]: u })); }
    catch (err) { onDone("Gabim: " + (err as Error).message); }
    finally { setBusy(false); }
  }

  async function save() {
    setBusy(true);
    const days = Math.round((Date.parse(e.end_date) - Date.parse(e.start_date)) / 864e5) + 1;
    if (days < 1) { setBusy(false); return onDone("Gabim: data “Deri” është para “Nga”."); }
    const link = e.link_url?.trim() || null;
    const { error } = await supabase.from("ad_requests").update({ ...e, link_url: link, price: Number(e.price) || 0, days }).eq("id", r.id);
    if (!error && r.banner_id) {
      const tz = (d: string) => new Date(d + "T00:00:00").toISOString();
      const end = new Date(Date.parse(e.end_date + "T00:00:00") + 864e5).toISOString();
      const b = await supabase.from("ad_banners").update({
        title: `${e.business_name} · ${r.order_no}`, client_name: e.business_name, link_url: link,
        image_url: e.image_url, mobile_image_url: e.mobile_image_url, start_date: tz(e.start_date), end_date: end,
        updated_at: new Date().toISOString(),
      }).eq("id", r.banner_id);
      if (b.error) { setBusy(false); return onDone("Gabim te baneri: " + b.error.message); }
    }
    setBusy(false);
    onDone(error ? "Gabim: " + error.message : undefined);
  }

  const field = (k: keyof Edit, label: string, type = "text") => (
    <label className="text-xs font-bold text-gray-500">{label}
      <input type={type} className={inp + " mt-1 text-black"} value={(e[k] ?? "") as string | number}
        onChange={(ev) => setE({ ...e, [k]: ev.target.value })} />
    </label>
  );

  return (
    <div className="mt-3 rounded-xl border border-gray-200 bg-gray-50 p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        {field("business_name", "Emri i biznesit")}
        {field("phone", "Telefoni")}
        {field("email", "Email", "email")}
        {field("link_url", "Linku (https://… ose tel:+383…)")}
        {field("start_date", "Nga", "date")}
        {field("end_date", "Deri", "date")}
        {field("price", "Çmimi (€)", "number")}
      </div>
      <div className="mt-3 flex flex-wrap gap-4 text-xs font-bold text-gray-500">
        <label className="cursor-pointer underline">Ndrysho foton (kompjuter)<input type="file" accept="image/*" className="hidden" onChange={(ev) => img("image_url", ev.target.files?.[0])} /></label>
        <label className="cursor-pointer underline">Ndrysho foton (telefon)<input type="file" accept="image/*" className="hidden" onChange={(ev) => img("mobile_image_url", ev.target.files?.[0])} /></label>
        {e.mobile_image_url && <button type="button" className="underline" onClick={() => setE({ ...e, mobile_image_url: null })}>Hiq foton e telefonit</button>}
      </div>
      <div className="mt-3 flex gap-2">
        {[e.image_url, e.mobile_image_url].filter(Boolean).map((u) => <img key={u!} src={u!} alt="" className="h-16 rounded border object-contain" />)}
      </div>
      <div className="mt-4 flex gap-2">
        <button disabled={busy} onClick={save} className="rounded-lg bg-[#d41c3d] px-4 py-2 text-xs font-extrabold text-white disabled:opacity-50">{busy ? "Duke ruajtur…" : "Ruaj"}</button>
        <button disabled={busy} onClick={() => onDone()} className="rounded-lg border border-gray-300 px-4 py-2 text-xs font-extrabold">Anulo</button>
      </div>
      {r.banner_id && <p className="mt-2 text-xs text-gray-500">Ndryshimet ruhen edhe te reklama që është në portal.</p>}
    </div>
  );
}

export default function KerkesatPage() {
  const [rows, setRows] = useState<Req[] | null>(null);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["k"]>("open");
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState("");
  const [editing, setEditing] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await supabase.from("ad_requests").select("*").order("created_at", { ascending: false }).limit(300);
    if (error) setMsg("Gabim: " + error.message + " (a e ke ekzekutuar SQL 33?)");
    setRows((data as Req[]) || []);
  }, []);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  async function update(r: Req, patch: Partial<Req>, label: string) {
    if (label === "Refuzo" && !confirm(`Ta refuzoj kërkesën ${r.order_no}?`)) return;
    setBusy(r.id + label); setMsg("");
    const { error } = await supabase.from("ad_requests").update(patch).eq("id", r.id);
    setBusy("");
    if (error) return setMsg("Gabim: " + error.message);
    await load();
  }

  async function remove(r: Req) {
    const also = r.banner_id ? "\n\nDo të fshihet edhe reklama nga portali." : "";
    if (!confirm(`Ta fshij kërkesën ${r.order_no} (${r.business_name})?${also}\n\nKjo nuk kthehet mbrapa.`)) return;
    setBusy(r.id + "del"); setMsg("");
    if (r.banner_id) {
      const b = await supabase.from("ad_banners").delete().eq("id", r.banner_id);
      if (b.error) { setBusy(""); return setMsg("Gabim te baneri: " + b.error.message); }
    }
    const { error } = await supabase.from("ad_requests").delete().eq("id", r.id);
    setBusy("");
    if (error) return setMsg("Gabim: " + error.message);
    await load();
  }

  const list = (rows || []).filter((r) =>
    filter === "all" ? true :
    filter === "rejected" ? r.status === "rejected" :
    filter === "live" ? !!r.banner_id :
    r.status !== "rejected" && !r.banner_id);

  const btn = "rounded-lg px-3 py-1.5 text-xs font-extrabold transition disabled:opacity-40";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl bg-white p-6 shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-[#d41c3d]">Kërkesat për reklama</h1>
          <p className="mt-1 text-sm text-gray-500">Mirato banerin dhe shëno pagesën kur të arrijë transferta – reklama krijohet vetë me datat e zgjedhura.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/advertising/cmimet" className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-bold">Çmimet & IBAN</Link>
          <a href="/reklamo/krijo" target="_blank" className="rounded-xl bg-[#d41c3d] px-4 py-2 text-sm font-bold text-white">Faqja publike ↗</a>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((x) => (
          <button key={x.k} onClick={() => setFilter(x.k)} className={`rounded-full px-4 py-2 text-sm font-bold ${filter === x.k ? "bg-black text-white" : "bg-white text-gray-700"}`}>{x.l}</button>
        ))}
      </div>
      {msg && <p className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{msg}</p>}

      {rows === null ? <p className="text-gray-400">Duke ngarkuar…</p> : list.length === 0 ? (
        <p className="rounded-2xl bg-white p-6 text-sm font-semibold text-gray-500">Asnjë kërkesë këtu.</p>
      ) : (
        <div className="grid gap-4">
          {list.map((r) => {
            const [bl, bc] = badge(r);
            return (
              <div key={r.id} className="grid gap-4 rounded-2xl bg-white p-5 shadow-sm md:grid-cols-[220px_1fr]">
                <div className="space-y-2">
                  <a href={r.image_url} target="_blank"><img src={r.image_url} alt="" className="w-full rounded-lg border object-contain" /></a>
                  {r.mobile_image_url && <a href={r.mobile_image_url} target="_blank"><img src={r.mobile_image_url} alt="" className="w-2/3 rounded-lg border object-contain" /></a>}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <b className="text-lg">{r.business_name}</b>
                    <span className="text-xs font-bold text-gray-400">{r.order_no}</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${bc}`}>{bl}</span>
                  </div>
                  <p className="mt-1 text-sm text-gray-600">{title(r.position)} · {r.start_date} – {r.end_date} ({r.days} ditë) · <b className="text-black">{eur(r.price)}</b></p>
                  <p className="mt-1 text-sm text-gray-600">
                    <a href={`tel:${r.phone}`} className="underline">{r.phone}</a> · <a href={`mailto:${r.email}?subject=Reklama ${r.order_no}`} className="underline">{r.email}</a>
                  </p>
                  {r.link_url ? <a href={r.link_url} target="_blank" rel="noopener noreferrer nofollow" className="mt-1 block truncate text-sm text-blue-600 underline">{r.link_url}</a> : <p className="mt-1 text-sm text-gray-400">Pa link</p>}
                  <div className="mt-3 flex flex-wrap gap-2">
                    {!r.banner_id && r.status !== "rejected" && (
                      <>
                        <button disabled={!!busy || r.status === "approved"} onClick={() => update(r, { status: "approved" }, "Mirato")} className={`${btn} bg-green-600 text-white`}>✓ Mirato</button>
                        <button disabled={!!busy} onClick={() => update(r, { paid_at: r.paid_at ? null : new Date().toISOString() }, "Paguar")} className={`${btn} ${r.paid_at ? "bg-purple-600 text-white" : "border border-purple-300 text-purple-700"}`}>€ {r.paid_at ? "Paguar ✓" : "Paguar"}</button>
                        <button disabled={!!busy} onClick={() => update(r, { status: "rejected" }, "Refuzo")} className={`${btn} border border-gray-300 text-gray-700`}>✕ Refuzo</button>
                      </>
                    )}
                    {r.status === "rejected" && <button disabled={!!busy} onClick={() => update(r, { status: "pending" }, "Rikthe")} className={`${btn} border border-gray-300`}>Rikthe në pritje</button>}
                    {r.banner_id && <Link href={`/admin/advertising/${r.position}?banner=${r.banner_id}`} className={`${btn} bg-black text-white`}>Hap banerin në Reklamat →</Link>}
                    <button disabled={!!busy} onClick={() => setEditing(editing === r.id ? null : r.id)} className={`${btn} border border-gray-300`}>✎ Ndrysho</button>
                    <button disabled={!!busy} onClick={() => remove(r)} className={`${btn} border border-red-300 text-red-600`}>🗑 Fshij</button>
                  </div>
                  {editing === r.id && <EditForm r={r} onDone={(m) => { setEditing(null); if (m) setMsg(m); void load(); }} />}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
