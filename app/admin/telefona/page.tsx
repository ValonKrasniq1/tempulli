"use client";
/* Admin: databaza e telefonave (Tempulli Tech, si GSMArena) */
import { useEffect, useState } from "react";
import { prepareDevicePhoto } from "../../../lib/devicePhoto";
import { supabase } from "../../../lib/supabase";
import { slugify } from "../../../lib/marketplace";
import { deviceName, type Device } from "../../../lib/tech";

import LineIcon from "../../../components/LineIcon";
const inp = "w-full rounded-xl border border-gray-300 bg-white p-2.5 text-sm";
const FIELDS: [keyof Device, string, "text" | "number"][] = [
  ["kind", "Lloji: telefon / laptop / tablet", "text"],
  ["brand", "Marka (p.sh. Samsung)", "text"],
  ["model", "Modeli (p.sh. Galaxy S25)", "text"],
  ["image_url", "Linku i fotos https://", "text"],
  ["released", "Doli (p.sh. Shkurt 2025)", "text"],
  ["price_eur", "Çmimi rreth (€)", "number"],
  ["os", "Sistemi (Android 15 / iOS 18)", "text"],
  ["display_size", "Ekrani (inç, p.sh. 6.2)", "number"],
  ["display_type", "Lloji i ekranit (AMOLED…)", "text"],
  ["resolution", "Rezolucioni (2340×1080)", "text"],
  ["refresh_hz", "Rifreskimi (Hz)", "number"],
  ["chipset", "Procesori", "text"],
  ["gpu", "Grafika – vetëm laptop (p.sh. RTX 4060)", "text"],
  ["ram_gb", "RAM (p.sh. 8 / 12)", "text"],
  ["storage", "Memoria (128 / 256 GB)", "text"],
  ["main_camera", "Kamera kryesore", "text"],
  ["front_camera", "Kamera selfie", "text"],
  ["battery_mah", "Bateria (mAh) – telefon", "number"],
  ["battery_wh", "Bateria (Wh) – laptop", "number"],
  ["charging", "Karikimi (p.sh. 45W)", "text"],
  ["weight_g", "Pesha (g)", "number"],
];
type Form = Record<string, string>;
const empty = (): Form => Object.fromEntries(FIELDS.map(([k]) => [k, ""]));

export default function Page() {
  const [list, setList] = useState<Device[]>([]);
  const [f, setF] = useState<Form>(empty());
  const [editId, setEditId] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [uploading, setUploading] = useState(false);

  // Ngarko foton direkt te Tempulli (nuk prishet si linqet nga faqe te tjera)
  async function uploadPhoto(file: File | undefined) {
    if (!file) return;
    if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) return setMsg("Foto: vetëm PNG, JPG ose WEBP.");
    if (file.size > 15 * 1024 * 1024) return setMsg("Foto: maksimumi 15 MB.");
    setUploading(true);
    // heq sfondin e bardhe, pret hapesirat dhe e vendos ne 900×1200 (laptopet 1200×900)
    let blob: Blob;
    try {
      blob = await prepareDevicePhoto(file, (f.kind || "").trim() === "laptop");
    } catch (e) {
      setUploading(false);
      return setMsg((e as Error).message);
    }
    const path = `devices/${Date.now()}.png`;
    const { error } = await supabase.storage.from("news-images").upload(path, blob, { contentType: "image/png" });
    setUploading(false);
    if (error) return setMsg("Gabim gjatë ngarkimit: " + error.message);
    const url = supabase.storage.from("news-images").getPublicUrl(path).data.publicUrl;
    setF((cur) => ({ ...cur, image_url: url }));
    setMsg("✓ Fotoja u ngarkua. Kliko \"Ruaj\".");
  }

  // Kontrollon qe linku eshte vertet foto qe hapet (jo faqe interneti)
  const imageLoads = (url: string) =>
    new Promise<boolean>((res) => {
      const im = new Image();
      im.onload = () => res(im.naturalWidth > 0);
      im.onerror = () => res(false);
      im.referrerPolicy = "no-referrer";
      im.src = url;
      setTimeout(() => res(false), 8000);
    });

  async function load() {
    const { data, error } = await supabase.from("tech_devices").select("*").order("created_at", { ascending: false });
    if (error) setMsg(error.message.includes("tech_devices") ? "Ekzekuto SQL 21 (21-tech-telefona.sql) në Supabase." : error.message);
    setList((data as Device[]) || []);
  }
  useEffect(() => {
    load();
  }, []);

  async function save() {
    if (!f.brand.trim() || !f.model.trim()) return setMsg("Marka dhe modeli duhen.");
    if (f.kind && !["telefon", "laptop", "tablet"].includes(f.kind.trim())) return setMsg("Lloji: shkruaj telefon, laptop ose tablet.");
    if (f.image_url && !/^https:\/\//.test(f.image_url)) return setMsg("Foto: linku duhet të fillojë me https://");
    if (f.image_url && !(await imageLoads(f.image_url.trim())))
      return setMsg("Foto: ky link nuk hapet si foto. Kopjo linkun e vetë fotos (klik i djathtë mbi foto → \"Copy image address\") ose ngarko foton nga kompjuteri.");
    const row: Record<string, unknown> = {};
    for (const [k, , t] of FIELDS) {
      const v = (f[k] || "").trim();
      row[k] = v === "" ? null : t === "number" ? Number(v.replace(",", ".")) : v;
    }
    if (!row.kind) row.kind = "telefon";
    if (!editId) row.slug = slugify(`${f.brand} ${f.model.toLowerCase().startsWith(f.brand.toLowerCase()) ? f.model.slice(f.brand.length) : f.model}`);
    const { error } = editId ? await supabase.from("tech_devices").update(row).eq("id", editId) : await supabase.from("tech_devices").insert(row);
    if (error) return setMsg(/unique|duplicate/i.test(error.message) ? "Ky telefon ekziston." : error.message);
    setMsg(editId ? "✓ U ruajt." : "✓ U shtua.");
    setF(empty());
    setEditId(null);
    load();
  }

  function edit(d: Device) {
    setEditId(d.id);
    setF(Object.fromEntries(FIELDS.map(([k]) => [k, d[k] === null || d[k] === undefined ? "" : String(d[k])])));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function toggle(d: Device & { published?: boolean }) {
    await supabase.from("tech_devices").update({ published: !d.published }).eq("id", d.id);
    load();
  }

  return (
    <div>
      <h1 className="text-3xl font-extrabold"><LineIcon name="smartphone" /> Telefonat & <LineIcon name="laptop" /> Laptopët</h1>
      <p className="mt-1 text-gray-500">Databaza e Tempulli Tech (si GSMArena). Merr specifikat nga faqja zyrtare e prodhuesit.</p>
      {msg && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{msg}</p>}
      <div className="mt-5 grid gap-2 rounded-2xl bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-3">
        {FIELDS.map(([k, label, t]) => (
          <input key={k} className={inp} placeholder={label} inputMode={t === "number" ? "decimal" : undefined} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
        ))}
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-gray-300 p-3 sm:col-span-2 lg:col-span-3">
          {f.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={f.image_url} alt="" referrerPolicy="no-referrer" className="h-20 w-16 rounded-lg bg-gray-100 object-contain" />
          ) : (
            <span className="grid h-20 w-16 place-items-center rounded-lg bg-gray-100 text-xs text-gray-400">pa foto</span>
          )}
          <label className="cursor-pointer rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-bold text-white">
            {uploading ? "Duke ngarkuar…" : <><LineIcon name="camera" /> Ngarko foton</>}
            <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => uploadPhoto(e.target.files?.[0])} />
          </label>
          {f.image_url && <button type="button" onClick={() => setF({ ...f, image_url: "" })} className="rounded-xl border px-4 py-2.5 text-sm font-bold">Hiq foton</button>}
          <span className="text-xs text-gray-500">Çdo madhësi: sfondi i bardhë hiqet vetë dhe fotoja përshtatet në 900×1200 px (laptopët 1200×900)</span>
        </div>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
          <button onClick={save} className="rounded-xl bg-green-600 px-5 py-2.5 text-sm font-bold text-white">{editId ? "Ruaj ndryshimet" : "+ Shto telefonin"}</button>
          {editId && <button onClick={() => { setEditId(null); setF(empty()); }} className="rounded-xl border px-5 py-2.5 text-sm font-bold">Anulo</button>}
        </div>
      </div>
      <div className="mt-5 grid gap-2">
        {list.map((d) => {
          const pub = (d as Device & { published?: boolean }).published !== false;
          return (
            <div key={d.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white p-3 text-sm shadow-sm">
              <span>
                <b>{deviceName(d)}</b> · {d.released || "—"} · <LineIcon name="eye" /> {d.popularity} {!pub && <span className="ml-1 rounded bg-gray-200 px-1.5 text-xs">i fshehur</span>}
              </span>
              <span className="flex gap-2">
                <button onClick={() => edit(d)} className="rounded-lg border px-3 py-1.5 font-bold">Ndrysho</button>
                <button onClick={() => toggle(d as Device & { published?: boolean })} className="rounded-lg border px-3 py-1.5 font-bold">{pub ? "Fshih" : "Shfaq"}</button>
                <a href={`/teknologji/telefona/${d.slug}`} target="_blank" className="rounded-lg border px-3 py-1.5 font-bold">↗</a>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
