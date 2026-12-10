"use client";
/* Regjistrimi i autosallonit: /autosallone/regjistrohu
   Kycja me kod -> profili (emri, qyteti, telefoni, logoja...) -> e miraton admini. */
import { useEffect, useState } from "react";
import Link from "next/link";
import EditorialNav from "../../../components/EditorialNav";
import Footer from "../../../components/Footer";
import OtpLogin from "../../../components/OtpLogin";
import { supabase } from "../../../lib/supabase";
import { CITIES, slugify, type Dealer } from "../../../lib/marketplace";

import LineIcon from "../../../components/LineIcon";
const field = "tp-mk-field w-full rounded-xl border border-[#353940] bg-[#171A1F] p-3 text-white outline-none focus:border-[#D41C3D]";
const btn = "rounded-xl bg-[#D41C3D] px-5 py-3 font-semibold text-white disabled:opacity-40";

export default function Page() {
  const [userId, setUserId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [existing, setExisting] = useState<Dealer | null>(null);
  const [name, setName] = useState("");
  const [city, setCity] = useState("Preshevë");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState(true);
  const [hours, setHours] = useState("E hënë–E shtunë, 08:00–19:00");
  const [description, setDescription] = useState("");
  const [mapsUrl, setMapsUrl] = useState("");
  const [logo, setLogo] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUserId(data.user?.id ?? null);
      setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setUserId(s?.user?.id ?? null));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!userId) return;
    supabase
      .from("autosallone")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle()
      .then(({ data }) => setExisting((data as Dealer | null) ?? null));
  }, [userId]);

  async function submit() {
    if (!userId) return;
    if (name.trim().length < 2 || !phone.trim()) return setMsg("Shkruaj emrin e autosallonit dhe telefonin.");
    if (mapsUrl && !/^https:\/\/(www\.)?(google\.[a-z.]+\/maps|maps\.app\.goo\.gl|goo\.gl\/maps)/i.test(mapsUrl.trim()))
      return setMsg("Linku i hartës duhet të jetë nga Google Maps.");
    if (logo && (logo.size > 2 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp"].includes(logo.type)))
      return setMsg("Logoja: JPG/PNG/WebP, deri 2 MB.");
    setBusy(true);
    setMsg("");
    try {
      let logo_path: string | null = null;
      if (logo) {
        const ext = logo.type === "image/png" ? "png" : logo.type === "image/webp" ? "webp" : "jpg";
        logo_path = `${userId}/logo-${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage.from("marketplace-images").upload(logo_path, logo, { contentType: logo.type });
        if (error) throw error;
      }
      const slug = `${slugify(name)}-${slugify(city)}`.slice(0, 60);
      const { data, error } = await supabase
        .from("autosallone")
        .insert({
          user_id: userId,
          name: name.trim(),
          slug,
          city,
          address: address.trim() || null,
          phone: phone.trim(),
          whatsapp,
          hours: hours.trim() || null,
          description: description.trim() || null,
          maps_url: mapsUrl.trim() || null,
          logo_path,
          status: "pending",
        })
        .select("*")
        .single();
      if (error) throw new Error(/duplicate|unique/i.test(error.message) ? "Ky emër autosalloni ekziston në këtë qytet." : error.message);
      setExisting(data as Dealer);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Gabim gjatë regjistrimit.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0B0D0F] text-white">
      <EditorialNav />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-5 sm:py-10">
        <Link href="/autosallone" className="text-sm font-semibold text-[#F46B83]">← Autosallonet</Link>
        <h1 className="mt-3 text-3xl font-black">Regjistro autosallonin</h1>
        <p className="mt-2 text-white/65">
          Falas. Merr profilin tënd në Tempulli me logon, adresën, orarin dhe të gjitha veturat, me shenjën <b className="text-[#97C459]">✓ Autosallon</b>.
        </p>

        <section className="tp-box mt-6 rounded-2xl p-5 sm:p-7">
          {!ready ? (
            <p className="tp-box-text">Duke ngarkuar...</p>
          ) : !userId ? (
            <>
              <h2 className="tp-box-title mb-3 text-xl font-extrabold">1. Kyçu</h2>
              <OtpLogin />
            </>
          ) : existing ? (
            <div>
              <h2 className="tp-box-title text-xl font-extrabold">{existing.name}</h2>
              {existing.status === "approved" ? (
                <>
                  <p className="tp-box-text mt-2">✓ Autosalloni është aktiv. Çdo veturë që publikon te Shit–Bli del me shenjën ✓ Autosallon dhe në profilin tënd.</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link href={`/autosallone/${existing.slug}`} className={btn}>Shiko profilin</Link>
                    <Link href="/shit-bli?publiko=1" className="tp-box-btn2 rounded-xl px-5 py-3 font-semibold">+ Publiko veturë</Link>
                  </div>
                  <p className="tp-box-text mt-4 text-sm">
                    Linku yt për Instagram dhe Facebook: <b>tempulli.info/autosallone/{existing.slug}</b>
                  </p>
                </>
              ) : existing.status === "pending" ? (
                <p className="tp-box-text mt-2"><LineIcon name="hourglass" /> Faleminderit! Regjistrimi po shqyrtohet nga redaksia. Zakonisht miratohet brenda 24 orësh.</p>
              ) : (
                <p className="tp-box-text mt-2">Regjistrimi nuk u miratua. Na shkruani te Kontakti për më shumë informacion.</p>
              )}
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <h2 className="tp-box-title text-xl font-extrabold sm:col-span-2">2. Të dhënat e autosallonit</h2>
              <input className={`${field} sm:col-span-2`} placeholder="Emri i autosallonit" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
              <select className={field} value={city} onChange={(e) => setCity(e.target.value)} aria-label="Qyteti">
                <optgroup label="Lugina e Preshevës">{CITIES.lugina.map((c) => <option key={c}>{c}</option>)}</optgroup>
                <optgroup label="Kosovë">{CITIES.kosove.map((c) => <option key={c}>{c}</option>)}</optgroup>
              </select>
              <input className={field} placeholder="Adresa (rruga)" value={address} onChange={(e) => setAddress(e.target.value)} />
              <input className={field} type="tel" placeholder="Telefoni" value={phone} onChange={(e) => setPhone(e.target.value)} />
              <label className="tp-mk-field flex items-center justify-between rounded-xl border border-[#353940] bg-[#171A1F] p-3 text-sm">
                Ka WhatsApp në këtë numër
                <input type="checkbox" checked={whatsapp} onChange={(e) => setWhatsapp(e.target.checked)} className="h-5 w-5 accent-[#D41C3D]" />
              </label>
              <input className={`${field} sm:col-span-2`} placeholder="Orari" value={hours} onChange={(e) => setHours(e.target.value)} />
              <input className={`${field} sm:col-span-2`} placeholder="Linku i Google Maps (opsional)" value={mapsUrl} onChange={(e) => setMapsUrl(e.target.value)} />
              <textarea className={`${field} sm:col-span-2`} rows={3} maxLength={600} placeholder="Përshkrim i shkurtër: çfarë veturash ofroni, garancia, financimi…" value={description} onChange={(e) => setDescription(e.target.value)} />
              <label className="tp-mk-field flex items-center gap-3 rounded-xl border border-dashed border-[#555] p-3 text-sm sm:col-span-2">
                Logoja (opsionale)
                <input type="file" accept="image/jpeg,image/png,image/webp" className="max-w-full text-xs" onChange={(e) => setLogo(e.target.files?.[0] ?? null)} />
              </label>
              {msg && <p className="tp-box-text text-sm sm:col-span-2">{msg}</p>}
              <button type="button" className={`${btn} sm:col-span-2`} disabled={busy} onClick={submit}>{busy ? "Duke ruajtur..." : "Dërgo për miratim"}</button>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
