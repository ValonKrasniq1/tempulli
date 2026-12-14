"use client";
/* Partneret e Tempulli Tech: regjistrimi + paneli i produkteve (Tech Shop).
   Kycja me kod -> profili -> e miraton admini -> shton deri ne 10 produkte falas. */
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import OtpLogin from "../../../../components/OtpLogin";
import { supabase } from "../../../../lib/supabase";
import { CITIES, slugify } from "../../../../lib/marketplace";
import { BRANDS, PARTNER_KINDS, PRODUCT_CATEGORIES, PRODUCT_CONDITIONS, price, techImage, type TechPartner, type TechProduct } from "../../../../lib/tech";

import LineIcon from "../../../../components/LineIcon";
const field = "tp-t-field w-full rounded-xl p-3";
const btn = "tp-t-btn rounded-xl px-5 py-3 font-semibold disabled:opacity-40";
const IMG_TYPES = ["image/jpeg", "image/png", "image/webp"];

async function upload(userId: string, f: File, prefix: string) {
  const ext = f.type === "image/png" ? "png" : f.type === "image/webp" ? "webp" : "jpg";
  const path = `${userId}/${prefix}-${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("marketplace-images").upload(path, f, { contentType: f.type });
  if (error) throw error;
  return path;
}

export default function Page() {
  const [userId, setUserId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [partner, setPartner] = useState<TechPartner | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  // Profili
  const [name, setName] = useState("");
  const [kind, setKind] = useState(PARTNER_KINDS[0]);
  const [city, setCity] = useState("Prishtinë");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState(true);
  const [hours, setHours] = useState("E hënë–E shtunë, 09:00–20:00");
  const [services, setServices] = useState("");
  const [description, setDescription] = useState("");
  const [mapsUrl, setMapsUrl] = useState("");
  const [logo, setLogo] = useState<File | null>(null);

  // Produktet
  const [products, setProducts] = useState<TechProduct[]>([]);
  const [pTitle, setPTitle] = useState("");
  const [pCat, setPCat] = useState(PRODUCT_CATEGORIES[0]);
  const [pBrand, setPBrand] = useState("");
  const [pCond, setPCond] = useState<(typeof PRODUCT_CONDITIONS)[number]>("I ri");
  const [pWarranty, setPWarranty] = useState("");
  const [pPrice, setPPrice] = useState("");
  const [pOld, setPOld] = useState("");
  const [pUntil, setPUntil] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pFiles, setPFiles] = useState<File[]>([]);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUserId(data.user?.id ?? null);
      setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setUserId(s?.user?.id ?? null));
    return () => sub.subscription.unsubscribe();
  }, []);

  const loadProducts = useCallback(async (pid: string) => {
    const { data } = await supabase.from("tech_products").select("*").eq("partner_id", pid).order("created_at", { ascending: false });
    setProducts((data as TechProduct[] | null) || []);
  }, []);

  useEffect(() => {
    if (!userId) return;
    supabase
      .from("tech_partners")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error && /tech_partners/.test(error.message)) setMsg("Partnerët po përgatiten. Provo përsëri pas pak.");
        const p = (data as TechPartner | null) ?? null;
        setPartner(p);
        if (p?.status === "approved") loadProducts(p.id);
      });
  }, [userId, loadProducts]);

  async function register() {
    if (!userId) return;
    if (name.trim().length < 2 || !phone.trim()) return setMsg("Shkruaj emrin e biznesit dhe telefonin.");
    if (mapsUrl && !/^https:\/\/(www\.)?(google\.[a-z.]+\/maps|maps\.app\.goo\.gl|goo\.gl\/maps)/i.test(mapsUrl.trim())) return setMsg("Linku i hartës duhet të jetë nga Google Maps.");
    if (logo && (logo.size > 2 * 1024 * 1024 || !IMG_TYPES.includes(logo.type))) return setMsg("Logoja: JPG/PNG/WebP, deri 2 MB.");
    setBusy(true);
    setMsg("");
    try {
      const logo_path = logo ? await upload(userId, logo, "tech-logo") : null;
      const { data, error } = await supabase
        .from("tech_partners")
        .insert({
          user_id: userId,
          name: name.trim(),
          slug: `${slugify(name)}-${slugify(city)}`.slice(0, 60),
          kind,
          city,
          address: address.trim() || null,
          phone: phone.trim(),
          whatsapp,
          hours: hours.trim() || null,
          services: services.trim() || null,
          description: description.trim() || null,
          maps_url: mapsUrl.trim() || null,
          logo_path,
          status: "pending",
        })
        .select("*")
        .single();
      if (error) throw new Error(/duplicate|unique/i.test(error.message) ? "Ky biznes ekziston në këtë qytet ose ke regjistruar një tjetër me këtë llogari." : error.message);
      setPartner(data as TechPartner);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Gabim gjatë regjistrimit.");
    } finally {
      setBusy(false);
    }
  }

  async function addProduct() {
    if (!userId || !partner) return;
    if (pTitle.trim().length < 3) return setMsg("Shkruaj emrin e produktit.");
    if (pFiles.length > 6) return setMsg("Deri në 6 foto.");
    if (pFiles.some((f) => f.size > 5 * 1024 * 1024 || !IMG_TYPES.includes(f.type))) return setMsg("Fotot: JPG/PNG/WebP, deri 5 MB secila.");
    const priceNum = pPrice.trim() ? Number(pPrice.replace(",", ".")) : null;
    if (priceNum !== null && (!Number.isFinite(priceNum) || priceNum < 0)) return setMsg("Çmimi nuk është i saktë.");
    const oldNum = pOld.trim() ? Number(pOld.replace(",", ".")) : null;
    if (oldNum !== null && (!Number.isFinite(oldNum) || priceNum === null || oldNum <= priceNum)) return setMsg("Çmimi i vjetër duhet të jetë më i madh se çmimi i ri.");
    setBusy(true);
    setMsg("");
    try {
      const image_paths: string[] = [];
      for (const f of pFiles) image_paths.push(await upload(userId, f, "tech"));
      const { error } = await supabase.from("tech_products").insert({
        partner_id: partner.id,
        user_id: userId,
        title: pTitle.trim(),
        category: pCat,
        brand: pBrand || null,
        condition: pCond,
        warranty: pWarranty.trim() || null,
        price: priceNum,
        description: pDesc.trim() || null,
        image_paths,
        ...(oldNum !== null ? { old_price: oldNum, deal_until: pUntil ? new Date(`${pUntil}T23:59:00`).toISOString() : null } : {}),
      });
      if (error) throw new Error(error.message.includes("Limiti") ? error.message : error.message);
      setPTitle("");
      setPPrice("");
      setPOld("");
      setPUntil("");
      setPDesc("");
      setPWarranty("");
      setPFiles([]);
      setMsg("✓ Produkti u publikua në Tech Shop.");
      loadProducts(partner.id);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Gabim gjatë publikimit.");
    } finally {
      setBusy(false);
    }
  }

  async function setStatus(id: string, status: TechProduct["status"]) {
    const { error } = await supabase.from("tech_products").update({ status }).eq("id", id);
    if (error) return setMsg(error.message);
    if (partner) loadProducts(partner.id);
  }
  async function remove(id: string) {
    if (!confirm("Ta fshij këtë produkt?")) return;
    const { error } = await supabase.from("tech_products").delete().eq("id", id);
    if (error) return setMsg(error.message);
    if (partner) loadProducts(partner.id);
  }

  const active = products.filter((p) => p.status === "active").length;
  const limit = partner?.product_limit ?? 10;

  return (
    <>
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-5 sm:py-10">
        <Link href="/teknologji/partneret" className="tp-t-accent text-sm font-semibold">← Servise & dyqane</Link>
        <h1 className="mt-3 text-3xl font-black">{partner?.status === "approved" ? "Paneli i partnerit" : "Bëhu partner i Tempulli Tech"}</h1>
        {!partner && (
          <p className="tp-box-text mt-2">
            Falas. Profil me logon, adresën, orarin dhe shërbimet, plus deri në <b>10 produkte</b> në Tech Shop. Klientët të shkruajnë direkt në WhatsApp.
          </p>
        )}

        <section className="tp-t-surface mt-6 rounded-2xl p-5 sm:p-7">
          {!ready ? (
            <p className="tp-t-text">Duke ngarkuar...</p>
          ) : !userId ? (
            <>
              <h2 className="tp-t-title mb-3 text-xl font-extrabold">1. Kyçu</h2>
              <OtpLogin />
            </>
          ) : partner ? (
            <div>
              <h2 className="tp-t-title text-xl font-extrabold">{partner.name}</h2>
              {partner.status === "approved" ? (
                <>
                  <p className="tp-t-text mt-1 text-sm">✓ Aktiv · {active}/{limit} produkte aktive</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link href={`/teknologji/partneret/${partner.slug}`} className="tp-t-btn2 rounded-xl px-4 py-2.5 text-sm font-semibold">Shiko profilin</Link>
                  </div>
                  <p className="tp-t-text mt-3 text-sm">Linku yt për Instagram: <b>tempulli.info/teknologji/partneret/{partner.slug}</b></p>
                </>
              ) : partner.status === "pending" ? (
                <p className="tp-t-text mt-2"><LineIcon name="hourglass" /> Faleminderit! Regjistrimi po shqyrtohet nga redaksia, zakonisht brenda 24 orësh. Pas miratimit këtu shton produktet.</p>
              ) : (
                <p className="tp-t-text mt-2">Regjistrimi nuk u miratua. Na shkruani te Kontakti.</p>
              )}
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <h2 className="tp-t-title text-xl font-extrabold sm:col-span-2">2. Të dhënat e biznesit</h2>
              <input className={`${field} sm:col-span-2`} placeholder="Emri i biznesit" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
              <select className={field} value={kind} onChange={(e) => setKind(e.target.value)} aria-label="Lloji">{PARTNER_KINDS.map((k) => <option key={k}>{k}</option>)}</select>
              <select className={field} value={city} onChange={(e) => setCity(e.target.value)} aria-label="Qyteti">
                <optgroup label="Kosovë">{CITIES.kosove.map((c) => <option key={c}>{c}</option>)}</optgroup>
                <optgroup label="Lugina e Preshevës">{CITIES.lugina.map((c) => <option key={c}>{c}</option>)}</optgroup>
              </select>
              <input className={field} placeholder="Adresa (rruga)" value={address} onChange={(e) => setAddress(e.target.value)} />
              <input className={field} type="tel" placeholder="Telefoni" value={phone} onChange={(e) => setPhone(e.target.value)} />
              <label className="tp-t-field flex items-center justify-between rounded-xl p-3 text-sm sm:col-span-2">
                Ka WhatsApp në këtë numër
                <input type="checkbox" checked={whatsapp} onChange={(e) => setWhatsapp(e.target.checked)} className="h-5 w-5 accent-[#16a34a]" />
              </label>
              <input className={`${field} sm:col-span-2`} placeholder="Orari" value={hours} onChange={(e) => setHours(e.target.value)} />
              <input className={`${field} sm:col-span-2`} placeholder="Shërbimet, me presje: Ndërrim ekrani, Bateri, Softuer, Riparim laptopi" value={services} onChange={(e) => setServices(e.target.value)} />
              <input className={`${field} sm:col-span-2`} placeholder="Linku i Google Maps (opsional)" value={mapsUrl} onChange={(e) => setMapsUrl(e.target.value)} />
              <textarea className={`${field} sm:col-span-2`} rows={3} maxLength={600} placeholder="Përshkrim i shkurtër: çfarë ofroni, garancia, dërgesa…" value={description} onChange={(e) => setDescription(e.target.value)} />
              <label className="tp-t-field flex items-center gap-3 rounded-xl border-dashed p-3 text-sm sm:col-span-2">
                Logoja (opsionale)
                <input type="file" accept="image/jpeg,image/png,image/webp" className="max-w-full text-xs" onChange={(e) => setLogo(e.target.files?.[0] ?? null)} />
              </label>
              {msg && <p className="tp-t-text text-sm sm:col-span-2">{msg}</p>}
              <button type="button" className={`${btn} sm:col-span-2`} disabled={busy} onClick={register}>{busy ? "Duke ruajtur..." : "Dërgo për miratim"}</button>
            </div>
          )}
        </section>

        {partner?.status === "approved" && (
          <>
            <section className="tp-t-surface mt-6 rounded-2xl p-5 sm:p-7">
              <h2 className="tp-t-title text-xl font-extrabold">+ Shto produkt në Tech Shop</h2>
              {active >= limit ? (
                <p className="tp-t-text mt-2 text-sm">Ke arritur limitin falas ({limit} produkte aktive). Shëno një produkt si &quot;Shitur&quot; ose na kontakto për paketën Partner.</p>
              ) : (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <input className={`${field} sm:col-span-2`} placeholder="Emri: p.sh. iPhone 15 Pro 256GB" maxLength={120} value={pTitle} onChange={(e) => setPTitle(e.target.value)} />
                  <select className={field} value={pCat} onChange={(e) => setPCat(e.target.value)} aria-label="Kategoria">{PRODUCT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
                  <select className={field} value={pBrand} onChange={(e) => setPBrand(e.target.value)} aria-label="Marka">
                    <option value="">Marka</option>
                    {BRANDS.map((b) => <option key={b}>{b}</option>)}
                  </select>
                  <select className={field} value={pCond} onChange={(e) => setPCond(e.target.value as typeof pCond)} aria-label="Gjendja">{PRODUCT_CONDITIONS.map((c) => <option key={c}>{c}</option>)}</select>
                  <input className={field} placeholder="Garancia: p.sh. 12 muaj" value={pWarranty} onChange={(e) => setPWarranty(e.target.value)} />
                  <input className={`${field} sm:col-span-2`} inputMode="decimal" placeholder="Çmimi në € (bosh = me marrëveshje)" value={pPrice} onChange={(e) => setPPrice(e.target.value)} />
                  <input className={field} inputMode="decimal" placeholder="Ofertë? Çmimi i vjetër € (opsionale)" value={pOld} onChange={(e) => setPOld(e.target.value)} />
                  <label className="tp-t-muted grid gap-1 text-xs">Oferta vlen deri më (opsionale)<input className={field} type="date" value={pUntil} onChange={(e) => setPUntil(e.target.value)} /></label>
                  <textarea className={`${field} sm:col-span-2`} rows={3} maxLength={2000} placeholder="Përshkrimi: memoria, ngjyra, gjendja e baterisë…" value={pDesc} onChange={(e) => setPDesc(e.target.value)} />
                  <label className="tp-t-field flex flex-wrap items-center gap-3 rounded-xl p-3 text-sm sm:col-span-2">
                    Fotot (deri 6)
                    <input type="file" multiple accept="image/jpeg,image/png,image/webp" className="max-w-full text-xs" onChange={(e) => setPFiles(Array.from(e.target.files || []).slice(0, 6))} />
                  </label>
                  {msg && <p className="tp-t-text text-sm sm:col-span-2">{msg}</p>}
                  <button type="button" className={`${btn} sm:col-span-2`} disabled={busy} onClick={addProduct}>{busy ? "Duke publikuar..." : "Publiko produktin"}</button>
                </div>
              )}
            </section>

            <section className="mt-6 grid gap-3">
              <h2 className="text-xl font-extrabold">Produktet e tua</h2>
              {products.length === 0 && <p className="tp-box-text text-sm">Ende s&apos;ke produkte.</p>}
              {products.map((p) => (
                <div key={p.id} className="tp-t-card flex flex-wrap items-center gap-3 rounded-2xl p-3">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-black/20">
                    {p.image_paths?.[0] && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={techImage(p.image_paths[0])} alt="" className="h-full w-full object-cover" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="tp-t-title truncate font-bold">{p.title}</p>
                    <p className="tp-t-muted text-xs">{price(p.price)} · {p.status === "active" ? "Aktiv" : p.status === "sold" ? "Shitur" : "I fshehur"}</p>
                  </div>
                  <div className="flex gap-2 text-xs font-bold">
                    {p.status === "active" ? (
                      <button type="button" onClick={() => setStatus(p.id, "sold")} className="tp-t-chip rounded-lg px-3 py-2">Shitur</button>
                    ) : (
                      <button type="button" onClick={() => setStatus(p.id, "active")} className="tp-t-chip rounded-lg px-3 py-2">Aktivizo</button>
                    )}
                    <button type="button" onClick={() => remove(p.id)} className="tp-t-btn2 rounded-lg px-3 py-2">Fshij</button>
                  </div>
                </div>
              ))}
            </section>
          </>
        )}
      </main>
    </>
  );
}
