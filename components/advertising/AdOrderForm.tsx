"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import { AD_POSITIONS } from "../../lib/adPositions";

type Price = { position: string; price_7: number; price_30: number };
type Offer = { enabled: boolean; prices: Price[]; daily_home: number; daily_all: number };
type Invoice = { order_no: string; price: number; days: number; beneficiary: string; iban: string; bank: string; note: string };

const SITEWIDE = new Set(["sidebar", "sticky-mobile"]);
const RED = "#d41c3d";

function priceFor(p: Price | undefined, days: number) {
  if (!p || days < 1) return 0;
  const rest = days % 30;
  return Math.floor(days / 30) * Number(p.price_30) + Math.min(Number(p.price_30), Math.ceil(rest / 7) * Number(p.price_7));
}
function isoDay(offset = 0) {
  const d = new Date(Date.now() + offset * 864e5);
  return d.toLocaleDateString("sv-SE", { timeZone: "Europe/Belgrade" });
}
function daysBetween(a: string, b: string) {
  if (!a || !b) return 0;
  return Math.round((Date.parse(b) - Date.parse(a)) / 864e5) + 1;
}
const LINK_TYPES = [
  { k: "web", l: "Website", ph: "https://biznesi-im.com" },
  { k: "instagram", l: "Instagram", ph: "@biznesi_im" },
  { k: "facebook", l: "Facebook", ph: "facebook.com/biznesi.im" },
  { k: "whatsapp", l: "WhatsApp", ph: "044 123 456" },
  { k: "tel", l: "Thirrje", ph: "044 123 456" },
] as const;
type LinkType = (typeof LINK_TYPES)[number]["k"];

function intlPhone(v: string) {
  let d = v.replace(/[^0-9+]/g, "").replace(/^\+/, "").replace(/^00/, "");
  if (d.startsWith("0")) d = "383" + d.slice(1);
  return d;
}
function buildLink(t: LinkType, v: string): string | null {
  const x = v.trim();
  if (!x) return null;
  if (/^https?:\/\//i.test(x)) return x;
  if (t === "web") return "https://" + x;
  if (t === "instagram") return "https://instagram.com/" + x.replace(/^@/, "").replace(/^(www\.)?instagram\.com\//i, "");
  if (t === "facebook") return "https://facebook.com/" + x.replace(/^(www\.)?facebook\.com\//i, "");
  if (t === "whatsapp") return "https://wa.me/" + intlPhone(x);
  return "tel:+" + intlPhone(x);
}
const eur = (n: number) => `${n.toFixed(2).replace(".", ",")} €`;
const fmt = (n: number) => n.toLocaleString("sq-AL");

// Madhesia e kerkuar nga lib/adPositions: [gjeresia, lartesia]
function reqSize(size: string | undefined, kind: "d" | "m"): [number, number] | null {
  if (!size) return null;
  const part = kind === "m" ? size.split("Telefon")[1] : size.split("Telefon")[0];
  const m = part?.match(/(\d+)\s*×\s*(\d+)/);
  return m ? [Number(m[1]), Number(m[2])] : null;
}
function imageSize(file: File) {
  return new Promise<[number, number]>((ok, fail) => {
    const url = URL.createObjectURL(file);
    const im = new Image();
    im.onload = () => { ok([im.naturalWidth, im.naturalHeight]); URL.revokeObjectURL(url); };
    im.onerror = () => { fail(new Error("Fotoja nuk mund të lexohet.")); URL.revokeObjectURL(url); };
    im.src = url;
  });
}

async function upload(file: File) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error("Lejohen vetëm JPG, PNG ose WebP.");
  if (file.size > 3 * 1024 * 1024) throw new Error("Fotoja duhet të jetë deri në 3 MB.");
  const ext = file.type.split("/")[1].replace("jpeg", "jpg");
  const path = `uploads/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("ad-requests").upload(path, file, { contentType: file.type });
  if (error) throw new Error("Ngarkimi dështoi: " + error.message);
  return supabase.storage.from("ad-requests").getPublicUrl(path).data.publicUrl;
}

function Upload({ label, hint, url, onFile, busy }: { label: string; hint: string; url: string; onFile: (f: File) => void; busy: boolean }) {
  return (
    <label className="block cursor-pointer rounded-2xl border-2 border-dashed border-gray-200 p-4 text-center transition hover:border-[#d41c3d]">
      <span className="block text-sm font-extrabold">{label}</span>
      <span className="block text-xs text-gray-500">{hint}</span>
      {url ? <img src={url} alt="" className="mx-auto mt-3 max-h-32 rounded-lg object-contain" /> : <span className="mt-3 block text-sm font-bold text-[#d41c3d]">{busy ? "Duke ngarkuar…" : "Zgjidh foton"}</span>}
      <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
    </label>
  );
}

export default function AdOrderForm() {
  const [offer, setOffer] = useState<Offer | null | false>(null);
  const [pos, setPos] = useState("");
  const [start, setStart] = useState(isoDay(1));
  const [end, setEnd] = useState(isoDay(7));
  const [img, setImg] = useState("");
  const [mob, setMob] = useState("");
  const [busy, setBusy] = useState<"" | "d" | "m" | "send">("");
  const [err, setErr] = useState("");
  const [linkType, setLinkType] = useState<LinkType>("web");
  const [inv, setInv] = useState<Invoice | null>(null);
  const [f, setF] = useState({ business: "", phone: "", email: "", link: "", hp: "" });

  useEffect(() => {
    supabase.rpc("get_ad_offer").then(({ data, error }) => setOffer(error || !data ? false : (data as Offer)));
  }, []);

  const positions = useMemo(() => {
    if (!offer) return [];
    return offer.prices
      .map((p) => ({ p, info: AD_POSITIONS.find((a) => a.key === p.position) }))
      .filter((x) => x.info);
  }, [offer]);

  const days = daysBetween(start, end);
  const sel = positions.find((x) => x.p.position === pos);
  const total = priceFor(sel?.p, days);
  const daily = sel && offer ? (SITEWIDE.has(pos) ? offer.daily_all : offer.daily_home) : 0;
  const dSize = reqSize(sel?.info?.size, "d");
  const mSize = reqSize(sel?.info?.size, "m");

  async function pick(kind: "d" | "m", file: File) {
    setErr("");
    const need = kind === "d" ? dSize : mSize;
    if (!need) return setErr("Zgjidh fillimisht pozicionin.");
    try {
      const [w, h] = await imageSize(file);
      if (w !== need[0] || h !== need[1]) {
        return setErr(`Fotoja është ${w} × ${h} px, kurse duhet saktësisht ${need[0]} × ${need[1]} px. Përgatite në këtë madhësi dhe provo përsëri.`);
      }
    } catch (e) { return setErr((e as Error).message); }
    setBusy(kind);
    try { const u = await upload(file); if (kind === "d") setImg(u); else setMob(u); }
    catch (e) { setErr((e as Error).message); }
    finally { setBusy(""); }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (f.hp) return;
    setErr("");
    if (!pos) return setErr("Zgjidh pozicionin e reklamës.");
    if (!img) return setErr("Ngarko foton e banerit.");
    if (days < 7) return setErr("Kohëzgjatja minimale është 7 ditë.");
    if (!f.link.trim()) return setErr("Plotëso ku të çojë reklama kur klikohet.");
    setBusy("send");
    const { data, error } = await supabase.rpc("submit_ad_request", {
      p_position: pos, p_business: f.business, p_phone: f.phone, p_email: f.email, p_link: buildLink(linkType, f.link),
      p_image: img, p_mobile_image: mob || null, p_start: start, p_end: end,
    });
    setBusy("");
    if (error) return setErr(error.message || "Kërkesa nuk u dërgua.");
    setInv(data as Invoice);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const input = "w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#d41c3d]";

  if (inv) {
    return (
      <main className="bg-gray-50 px-4 pb-10 pt-4 text-black">
        <div className="mx-auto max-w-2xl rounded-3xl bg-white p-8 shadow-sm print:shadow-none">
          <p className="text-sm font-extrabold uppercase" style={{ color: RED }}>Faturë proforma</p>
          <h1 className="mt-1 text-3xl font-extrabold">Porosia {inv.order_no}</h1>
          <p className="mt-2 text-gray-600">Faleminderit, {f.business}! Kërkesa u pranua. Reklama publikohet pasi të shqyrtohet baneri dhe të arrijë pagesa.</p>
          <dl className="mt-6 divide-y divide-gray-100 rounded-2xl border border-gray-100 text-sm">
            {[
              ["Pozicioni", sel?.info?.title || pos],
              ["Periudha", `${start} – ${end} (${inv.days} ditë)`],
              ["Përfituesi", inv.beneficiary],
              ["IBAN", inv.iban || "—"],
              ["Banka", inv.bank || "—"],
              ["Përshkrimi i pagesës", inv.order_no],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 p-3"><dt className="text-gray-500">{k}</dt><dd className="text-right font-bold">{v}</dd></div>
            ))}
            <div className="flex justify-between gap-4 bg-gray-50 p-4 text-base"><dt className="font-extrabold">Për t’u paguar</dt><dd className="font-extrabold" style={{ color: RED }}>{eur(Number(inv.price))}</dd></div>
          </dl>
          <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm font-semibold text-amber-900">Te përshkrimi i transfertës shkruaj patjetër numrin e porosisë <b>{inv.order_no}</b>.</p>
          {inv.note && <p className="mt-3 text-sm text-gray-600">{inv.note}</p>}
          <div className="mt-6 flex flex-wrap gap-3 print:hidden"><button onClick={() => window.print()} className="rounded-xl px-6 py-3 font-extrabold text-white" style={{ background: RED }}>Printo / Ruaj PDF</button><Link href="/" className="rounded-xl border border-gray-300 px-6 py-3 font-extrabold">Kthehu te Tempulli</Link></div>
        </div>
      </main>
    );
  }

  return (
    <main className="bg-gray-50 px-4 pb-10 pt-4 text-black">
      <div className="mx-auto max-w-4xl">
        <p className="text-sm font-extrabold uppercase" style={{ color: RED }}>Tempulli Advertising</p>
        <h1 className="mt-1 text-3xl font-extrabold md:text-5xl">Krijo reklamën tënde</h1>
        <p className="mt-3 text-gray-600">Zgjidh vendin, ngarko banerin dhe merr faturën menjëherë. Pagesa bëhet me transfertë bankare.</p>

        {offer === null && <p className="mt-8 text-gray-400">Duke ngarkuar…</p>}
        {offer === false && <p className="mt-8 rounded-2xl bg-white p-6 font-semibold">Oferta nuk u ngarkua. Provo përsëri pak më vonë.</p>}
        {offer && !offer.enabled && <p className="mt-8 rounded-2xl bg-white p-6 font-semibold">Rezervimet online janë të mbyllura për momentin. Na shkruaj te <a className="underline" href="mailto:info@tempulli.info">info@tempulli.info</a>.</p>}

        {offer && offer.enabled && (
          <form onSubmit={submit} className="mt-8 space-y-6">
            <section className="rounded-3xl bg-white p-6 shadow-sm">
              <h2 className="text-lg font-extrabold">1. Pozicioni</h2>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {positions.map(({ p, info }) => {
                  const d = SITEWIDE.has(p.position) ? offer.daily_all : offer.daily_home;
                  const on = pos === p.position;
                  return (
                    <button type="button" key={p.position} onClick={() => { if (pos !== p.position) { setPos(p.position); setImg(""); setMob(""); } }}
                      className={`rounded-2xl border-2 p-4 text-left transition ${on ? "border-[#d41c3d] bg-red-50/40" : "border-gray-100 hover:border-gray-300"}`}>
                      <span className="block font-extrabold">{info!.title}</span>
                      <span className="mt-1 block text-xs text-gray-500">{info!.description}</span>
                      <span className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                        <b>{eur(Number(p.price_7))}</b><span className="text-gray-500">/ 7 ditë</span>
                        <b>{eur(Number(p.price_30))}</b><span className="text-gray-500">/ 30 ditë</span>
                      </span>
                      {d > 0 && <span className="mt-1 block text-xs font-semibold text-green-700">≈ {fmt(d * 7)} shikime në javë</span>}
                      <span className="mt-1 block text-[11px] text-gray-400">Fotoja: {info!.size}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="rounded-3xl bg-white p-6 shadow-sm">
              <h2 className="text-lg font-extrabold">2. Baneri dhe periudha</h2>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {!sel ? (
                  <p className="rounded-2xl bg-gray-50 p-4 text-sm font-semibold text-gray-500 md:col-span-2">Zgjidh fillimisht pozicionin – pastaj të tregojmë madhësinë e saktë të fotos.</p>
                ) : (
                  <>
                    <Upload label={mSize ? "Foto për kompjuter" : "Fotoja e banerit"} hint={dSize ? `Saktësisht ${dSize[0]} × ${dSize[1]} px · deri 3 MB` : ""} url={img} busy={busy === "d"} onFile={(x) => pick("d", x)} />
                    {mSize && <Upload label="Foto për telefon (rekomandohet)" hint={`Saktësisht ${mSize[0]} × ${mSize[1]} px · deri 3 MB`} url={mob} busy={busy === "m"} onFile={(x) => pick("m", x)} />}
                  </>
                )}
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-3">
                <div className="md:col-span-3">
                  <span className="text-sm font-bold">Ku të çojë reklama kur klikohet?</span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {LINK_TYPES.map((t) => (
                      <button type="button" key={t.k} onClick={() => { setLinkType(t.k); if ((t.k === "whatsapp" || t.k === "tel") && !f.link) setF({ ...f, link: f.phone }); }}
                        className={`rounded-full px-4 py-1.5 text-sm font-bold ${linkType === t.k ? "bg-black text-white" : "bg-gray-100 text-gray-700"}`}>{t.l}</button>
                    ))}
                  </div>
                  <input required className={input + " mt-2"} placeholder={LINK_TYPES.find((t) => t.k === linkType)!.ph} value={f.link} onChange={(e) => setF({ ...f, link: e.target.value })} />
                  <p className="mt-1 text-xs text-gray-500">S’ke website? Zgjidh Instagram, Facebook, WhatsApp ose Thirrje – klienti të kontakton me një klik.</p>
                </div>
                <label className="text-sm font-bold">Nga
                  <input required type="date" min={isoDay(0)} className={input + " mt-1"} value={start} onChange={(e) => setStart(e.target.value)} />
                </label>
                <label className="text-sm font-bold">Deri
                  <input required type="date" min={start} className={input + " mt-1"} value={end} onChange={(e) => setEnd(e.target.value)} />
                </label>
                <div className="flex flex-col justify-end text-sm"><span className="text-gray-500">Kohëzgjatja</span><b>{days > 0 ? `${days} ditë` : "—"}</b></div>
              </div>
            </section>

            <section className="rounded-3xl bg-white p-6 shadow-sm">
              <h2 className="text-lg font-extrabold">3. Të dhënat e biznesit</h2>
              <div className="mt-4 grid gap-3 md:grid-cols-3">
                <input required placeholder="Emri i biznesit" className={input} value={f.business} onChange={(e) => setF({ ...f, business: e.target.value })} />
                <input required type="tel" placeholder="Telefoni" className={input} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
                <input required type="email" placeholder="Email" className={input} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
                <input tabIndex={-1} autoComplete="off" className="hidden" value={f.hp} onChange={(e) => setF({ ...f, hp: e.target.value })} />
              </div>
            </section>

            <section className="sticky bottom-3 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-black p-5 text-white shadow-lg">
              <div>
                <p className="text-xs text-gray-400">{sel ? `${sel.info!.title} · ${days} ditë${daily ? ` · ≈ ${fmt(daily * days)} shikime` : ""}` : "Zgjidh pozicionin"}</p>
                <p className="text-2xl font-extrabold">{eur(total)}</p>
              </div>
              <button disabled={!!busy} className="rounded-xl px-6 py-3 font-extrabold text-white disabled:opacity-60" style={{ background: RED }}>
                {busy === "send" ? "Duke dërguar…" : "Dërgo dhe merr faturën"}
              </button>
              {err && <p className="w-full rounded-xl bg-red-500/20 p-3 text-sm font-semibold">{err}</p>}
            </section>
            <p className="text-xs text-gray-500">Pagesa vetëm me transfertë bankare. Reklama publikohet pasi të miratohet baneri dhe të konfirmohet pagesa.</p>
          </form>
        )}
      </div>
    </main>
  );
}
