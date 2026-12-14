"use client";
/* Tempulli Shit–Bli & Punë (modeli Kleinanzeigen + pamja Vinted):
   - Butonat e rajonit: Të gjitha / Kosovë / Lugina e Preshevës
   - Kategori me ikona, kërkim i madh, karta me foto dhe çmim
   - Publikim në 3 hapa: 1) foto  2) titulli, çmimi, qyteti  3) kontakti (telefon, WhatsApp, Viber)
   - Shenja "✈️ Nga jashtë" për mallra që i sjellin mërgimtarët
   Shpalljet dalin publikisht vetëm pasi i miraton admini. */
import LineIcon from "./LineIcon";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";
import EditorialNav from "./EditorialNav";
import Footer from "./Footer";
import JobPlansBox from "./JobPlansBox";

import { JOB_TYPES, CAR_FUELS, CAR_GEARBOX, CAR_MAKES, CITIES, carLine, regionOfCity, slugify, type Kind, type Listing, type Region } from "../lib/marketplace";
export { regionOfCity };

const CATS: Record<Kind, { name: string; icon: string }[]> = {
  market: [
    { name: "Vetura", icon: "M5 17h14M6.5 17v1.5M17.5 17v1.5M4 13l1.6-4.3A2 2 0 0 1 7.5 7.4h9a2 2 0 0 1 1.9 1.3L20 13v4H4v-4Zm0 0h16M7.5 14.5h.01M16.5 14.5h.01" },
    { name: "Patundshmëri", icon: "M4 11.5 12 5l8 6.5M6 10v9h12v-9M10 19v-5h4v5" },
    { name: "Teknologji", icon: "M8 3.5h8a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 19V5A1.5 1.5 0 0 1 8 3.5ZM11 17.5h2" },
    { name: "Shtëpi", icon: "M4 18v-5.5A2.5 2.5 0 0 1 6.5 10h11a2.5 2.5 0 0 1 2.5 2.5V18M4 15h16M6 10V7a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3M5 18v2M19 18v2" },
    { name: "Moda", icon: "M9 4 4.5 6.5 6 10.5l2-1V20h8V9.5l2 1 1.5-4L15 4a3 3 0 0 1-6 0Z" },
    { name: "Shërbime", icon: "M14.5 5.5a4 4 0 0 0-5.3 5.3L4 16l2 2 5.2-5.2a4 4 0 0 0 5.3-5.3l-2.3 2.3-2-2 2.3-2.3Z" },
    { name: "Tjetër", icon: "M5 12h.01M12 12h.01M19 12h.01" },
  ],
  jobs: [
    { name: "Shitje", icon: "M4 7h16l-1.5 9.5a2 2 0 0 1-2 1.5h-9a2 2 0 0 1-2-1.5L4 7Zm4 0V5.5A1.5 1.5 0 0 1 9.5 4h5A1.5 1.5 0 0 1 16 5.5V7" },
    { name: "Gastronomi", icon: "M7 3v8a2 2 0 0 0 2 2v8M11 3v8a2 2 0 0 1-2 2M17 21V3c-2 0-3.5 2.5-3.5 6S15 13 17 13" },
    { name: "Teknologji", icon: "M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5V15H4V6.5ZM2.5 18.5h19M9 9l-2 2 2 2M15 9l2 2-2 2" },
    { name: "Administratë", icon: "M7 3.5h7l4 4V19a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 19V5A1.5 1.5 0 0 1 7 3.5ZM14 3.5V8h4M9 12h6M9 15.5h6" },
    { name: "Marketing", icon: "M4 10v4h3l6 4V6L7 10H4ZM17 9a4 4 0 0 1 0 6" },
    { name: "Shëndetësi", icon: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10ZM12 9v5M9.5 11.5h5" },
    { name: "Sezonale & Jashtë", icon: "M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18Z" },
    { name: "Tjetër", icon: "M5 12h.01M12 12h.01M19 12h.01" },
  ],
};

const REGIONS: { key: Region; label: string }[] = [
  { key: "all", label: "Të gjitha" },
  { key: "kosove", label: "Kosovë" },
  { key: "lugina", label: "Lugina e Preshevës" },
];

const field = "tp-mk-field w-full rounded-xl border border-[#353940] bg-[#171A1F] p-3 text-white outline-none focus:border-[#D41C3D]";
const btn = "rounded-xl bg-[#D41C3D] px-5 py-3 font-semibold text-white disabled:opacity-40";
const imageUrl = (path: string) => supabase.storage.from("marketplace-images").getPublicUrl(path).data.publicUrl;

function Icon({ d, size = 22 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

function ago(iso: string) {
  const m = Math.round((Date.now() - Date.parse(iso)) / 60000);
  if (m < 60) return `${Math.max(1, m)} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} orë`;
  const d = Math.round(h / 24);
  return d === 1 ? "dje" : `${d} ditë`;
}

export default function TempulliMarketplace({
  mode,
  initialItems,
  initialCity = null,
  initialCategory = null,
  heading,
  intro,
}: {
  mode: Kind;
  initialItems?: Listing[];
  initialCity?: string | null;
  initialCategory?: string | null;
  heading?: string;
  intro?: string;
}) {
  const isJobs = mode === "jobs";
  const [items, setItems] = useState<Listing[]>(initialItems ?? []);
  const [busy, setBusy] = useState(!initialItems);
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState<Region>(initialCity ? regionOfCity(initialCity) : "all");
  const [city, setCity] = useState(initialCity ?? "");
  const [category, setCategory] = useState(initialCategory ?? "");

  // publikimi
  const [showForm, setShowForm] = useState(false);
  const [step, setStep] = useState(1);
  const [userId, setUserId] = useState<string | null>(null);
  const [method, setMethod] = useState<"email" | "phone">("email");
  const [contact, setContact] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [formCity, setFormCity] = useState("Prishtinë");
  const [formCategory, setFormCategory] = useState(CATS[mode][0].name);
  const [price, setPrice] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [nowMs] = useState(() => Date.now());
  const [days, setDays] = useState("30");
  const [whatsapp, setWhatsapp] = useState(true);
  const [viber, setViber] = useState(false);
  const [abroad, setAbroad] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  // vetura
  const [carMake, setCarMake] = useState("");
  const [carModel, setCarModel] = useState("");
  const [carYear, setCarYear] = useState("");
  const [carKm, setCarKm] = useState("");
  const [carFuel, setCarFuel] = useState("");
  const [carGearbox, setCarGearbox] = useState("");
  const [dealerFound, setDealerId] = useState<string | null>(null);
  // filtrat e veturave
  const [fMake, setFMake] = useState("");
  const [fYear, setFYear] = useState("");
  const [fMax, setFMax] = useState("");
  const [fFuel, setFFuel] = useState("");
  const [fGear, setFGear] = useState("");
  // Punë: filtrat anash + fushat e reja
  const [fType, setFType] = useState("");
  const [fRemote, setFRemote] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [jobType, setJobType] = useState(JOB_TYPES[0]);
  const [remote, setRemote] = useState(false);
  const [posting, setPosting] = useState(false);
  const [message, setMessage] = useState("");

  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews]);

  useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(({ data }) => active && setUserId(data.user?.id ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => setUserId(session?.user?.id ?? null));
    // parametrat e adreses (?publiko=1, ?rajoni=lugina) lexohen pas renderimit te pare
    queueMicrotask(() => {
      if (!active) return;
      const p = new URLSearchParams(window.location.search);
      if (p.get("publiko")) setShowForm(true);
      const r = p.get("rajoni");
      if (r === "kosove" || r === "lugina") setRegion(r);
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // pa perdorues te kycur s'ka autosallon
  const dealerId = userId ? dealerFound : null;

  // Nese perdoruesi ka autosallon te miratuar, veturat e tij marrin shenjen "✓ Autosallon"
  useEffect(() => {
    if (!userId) return;
    supabase
      .from("autosallone")
      .select("id")
      .eq("user_id", userId)
      .eq("status", "approved")
      .maybeSingle()
      .then(({ data }) => setDealerId((data as { id: string } | null)?.id ?? null));
  }, [userId]);

  useEffect(() => {
    let active = true;
    (async () => {
      setBusy(true);
      const { data, error } = await supabase
        .from("marketplace_listings")
        .select("*")
        .eq("kind", mode)
        .eq("status", "approved")
        .order("created_at", { ascending: false })
        .limit(200);
      if (!active) return;
      const now = Date.now();
      setItems(((data as Listing[]) ?? []).filter((x) => !x.expires_at || Date.parse(x.expires_at) > now));
      setBusy(false);
      if (error) setMessage("Nuk u ngarkuan shpalljet. Provo përsëri pas pak.");
    })();
    return () => {
      active = false;
    };
  }, [mode]);

  const regionCities = region === "all" ? [...CITIES.kosove, ...CITIES.lugina] : CITIES[region];
  const visible = items.filter(
    (x) =>
      (region === "all" || regionOfCity(x.city) === region) &&
      (!city || x.city === city) &&
      (!category || x.category === category) &&
      (!query || `${x.title} ${x.description}`.toLocaleLowerCase().includes(query.toLocaleLowerCase())) &&
      (!fMake || x.car_make === fMake) &&
      (!fYear || (x.car_year ?? 0) >= Number(fYear)) &&
      (!fMax || (x.price ?? Infinity) <= Number(fMax)) &&
      (!fFuel || x.car_fuel === fFuel) &&
      (!fGear || x.car_gearbox === fGear) &&
      (!fType || x.job_type === fType) &&
      (!fRemote || !!x.remote)
  );
  // Premium ne krye (vetem te Pune)
  const premium = isJobs ? visible.filter((x) => x.is_premium) : [];
  const regular = isJobs ? visible.filter((x) => !x.is_premium) : visible;
  const activeFilters = [query, city, category, fType].filter(Boolean).length + (fRemote ? 1 : 0);
  function clearFilters() {
    setQuery("");
    setCity("");
    setCategory("");
    setFType("");
    setFRemote(false);
  }
  const isCars = !isJobs && category === "Vetura";

  function chooseRegion(r: Region) {
    setRegion(r);
    setCity("");
    try {
      const u = new URL(window.location.href);
      if (r === "all") u.searchParams.delete("rajoni");
      else u.searchParams.set("rajoni", r);
      window.history.replaceState(null, "", u);
    } catch {}
  }

  function openForm() {
    setShowForm(true);
    setStep(1);
    setMessage("");
    setTimeout(() => document.getElementById("tp-mk-form")?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
  }

  async function sendCode() {
    setAuthBusy(true);
    setMessage("");
    const address = method === "phone" ? contact.replace(/\s+/g, "") : contact.trim();
    const { error } = await supabase.auth.signInWithOtp(
      method === "email" ? { email: address, options: { shouldCreateUser: true } } : { phone: address, options: { shouldCreateUser: true } }
    );
    setAuthBusy(false);
    if (error) return setMessage(error.message);
    setSent(true);
    setMessage("Kodi u dërgua. Kontrollo " + (method === "email" ? "emailin" : "SMS-in") + ".");
  }

  async function verify() {
    setAuthBusy(true);
    setMessage("");
    const address = method === "phone" ? contact.replace(/\s+/g, "") : contact.trim();
    const { error } = await supabase.auth.verifyOtp(
      method === "email" ? { email: address, token: code, type: "email" } : { phone: address, token: code, type: "sms" }
    );
    setAuthBusy(false);
    if (error) return setMessage(error.message);
    setSent(false);
    setCode("");
    setMessage("");
  }

  function pickFiles(list: FileList | null) {
    const next = [...files, ...Array.from(list ?? [])].slice(0, 5);
    if (next.some((f) => f.size > 3 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp"].includes(f.type))) {
      setMessage("Lejohen deri në 5 foto JPG/PNG/WebP, deri 3 MB secila.");
      return;
    }
    setMessage("");
    setFiles(next);
  }

  async function submit() {
    if (!userId) return;
    if (title.trim().length < 5 || description.trim().length < 15 || (!phone.trim() && !email.trim())) {
      setMessage("Plotëso titullin, përshkrimin (min. 15 shkronja) dhe telefonin ose emailin.");
      return;
    }
    if (email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) {
      setMessage("Emaili nuk duket i saktë.");
      return;
    }
    setPosting(true);
    setMessage("");
    const paths: string[] = [];
    try {
      for (const file of files) {
        const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
        const path = `${userId}/${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage.from("marketplace-images").upload(path, file, { contentType: file.type, upsert: false });
        if (error) throw error;
        paths.push(path);
      }
      const base = {
        user_id: userId,
        kind: mode,
        title: title.trim(),
        description: description.trim(),
        city: formCity,
        category: formCategory,
        price: price !== "" ? Number(price) : null,
        contact_phone: phone.trim(),
        image_paths: paths,
        status: "pending",
      };
      const full = {
          ...base,
          from_abroad: abroad,
          contact_email: email.trim() || null,
          expires_at: new Date(Date.now() + Number(days) * 864e5).toISOString(),
          contact_whatsapp: !!phone.trim() && whatsapp,
          contact_viber: !!phone.trim() && viber,
          ...(dealerId ? { dealer_id: dealerId } : {}),
          ...(formCategory === "Vetura"
            ? {
                car_make: carMake || null,
                car_model: carModel.trim() || null,
                car_year: carYear ? Number(carYear) : null,
                car_km: carKm ? Number(carKm) : null,
                car_fuel: carFuel || null,
                car_gearbox: carGearbox || null,
              }
            : {}),
        };
      const jobExtra = isJobs ? { job_type: jobType, remote } : {};
      let { error } = await supabase.from("marketplace_listings").insert({ ...full, ...jobExtra });
      // nese SQL 30 s'eshte ekzekutuar ende, ruaje pa lloji/remote
      if (error && isJobs && /column|schema cache/i.test(error.message)) ({ error } = await supabase.from("marketplace_listings").insert(full));
      // nese SQL 18 s'eshte ekzekutuar ende, ruaje pa fushat e reja
      if (error && /column|schema cache/i.test(error.message)) ({ error } = await supabase.from("marketplace_listings").insert(base));
      if (error) throw error;
      setMessage("✓ Shpallja u dërgua! Del publikisht sapo ta miratojë redaksia.");
      setTitle("");
      setDescription("");
      setEmail("");
      setDays("30");
      setPrice("");
      setFiles([]);
      setAbroad(false);
      setStep(1);
      setShowForm(false);
    } catch (err) {
      for (const p of paths) await supabase.storage.from("marketplace-images").remove([p]);
      setMessage(err instanceof Error ? err.message : "Gabim gjatë publikimit.");
    } finally {
      setPosting(false);
    }
  }

  const canNext1 = isJobs || files.length > 0;
  const canNext2 = title.trim().length >= 5 && !!formCity;

  // Rreshti i nje oferte pune (logo, titulli, kompania/qyteti, lloji, sa kohe ka)
  function JobRow({ x }: { x: Listing }) {
    const isNew = nowMs - Date.parse(x.created_at) < 3 * 864e5;
    return (
      <Link href={`/shpallje/${x.id}`} className={`tp-mk-card group flex items-center gap-4 rounded-2xl p-3.5 transition sm:p-4 ${x.is_premium ? "ring-1 ring-[#f5b301]/60" : ""}`}>
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white text-[#f04b68] sm:h-[72px] sm:w-[72px]">
          {x.image_paths?.[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageUrl(x.image_paths[0])} alt="" loading="lazy" className="h-full w-full object-contain p-1" />
          ) : (
            <Icon d={(CATS[mode].find((c) => c.name === x.category) || CATS[mode][CATS[mode].length - 1]).icon} size={28} />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-2 text-[15px] font-extrabold leading-snug group-hover:text-[#f04b68] sm:text-base">{x.title}</h3>
            <span className="hidden shrink-0 text-xs text-white/45 sm:inline">{ago(x.created_at)}</span>
          </div>
          {x.price !== null && <p className="mt-0.5 text-sm font-black">{x.price.toLocaleString("de-DE")} € <span className="text-xs font-semibold text-white/50">/muaj</span></p>}
          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-white/65">
            <span className="inline-flex items-center gap-1 rounded-full border border-white/12 px-2 py-0.5"><LineIcon name="pin" className="text-[#f04b68]" />{x.city}</span>
            {x.job_type && <span className="rounded-full border border-white/12 px-2 py-0.5">{x.job_type}</span>}
            {x.remote && <span className="rounded-full border border-white/12 px-2 py-0.5">Në distancë</span>}
            {x.category && x.category !== "Tjetër" && <span className="rounded-full border border-white/12 px-2 py-0.5">{x.category}</span>}
            {isNew && <span className="rounded-full bg-[#D41C3D]/12 px-2 py-0.5 font-bold text-[#f04b68]">● E re</span>}
            <span className="text-white/45 sm:hidden">· {ago(x.created_at)}</span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0D0F] text-white">
      <EditorialNav />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-5 sm:py-10">
        {/* KOKA: titulli, rajoni, kerkimi */}
        <section className="tp-mk-hero rounded-3xl p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.25em] text-[#F46B83]">Tempulli {isJobs ? "Punë" : "Shit–Bli"}</p>
              <h1 className="tp-mk-title mt-1 text-3xl font-black sm:text-4xl">{heading || (isJobs ? "Gjej punën tënde të radhës" : "Bli dhe shit pranë teje")}</h1>
              {intro && <p className="tp-mk-text mt-2 max-w-2xl text-sm">{intro}</p>}
            </div>
            <div className="flex flex-wrap gap-2">
            {!isJobs && (
              <Link href="/autosallone" className="tp-box-btn2 inline-flex items-center gap-2 rounded-xl px-5 py-3 font-semibold"><LineIcon name="car" /> Autosallonet</Link>
            )}
            <button type="button" className={`${btn} inline-flex items-center gap-2`} onClick={openForm}>
              <span className="text-lg leading-none">+</span> {isJobs ? "Posto ofertë pune" : "Shit diçka"}
            </button>
            </div>
          </div>

          {/* Butonat e rajonit */}
          <div className="tp-seg mt-5 inline-flex max-w-full gap-1 overflow-x-auto rounded-xl p-1" role="tablist" aria-label="Rajoni">
            {REGIONS.map((r) => (
              <button
                key={r.key}
                type="button"
                role="tab"
                aria-selected={region === r.key}
                onClick={() => chooseRegion(r.key)}
                className="shrink-0 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-bold transition"
              >
                {r.label}
              </button>
            ))}
          </div>

          {!isJobs && (
          <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_220px]">
            <label className="tp-mk-field flex items-center gap-3 rounded-xl border border-[#353940] bg-[#171A1F] px-4 py-3 focus-within:border-[#D41C3D]">
              <Icon d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm9 16-4-4" size={18} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={isJobs ? "Çfarë pune po kërkon?" : "Çfarë po kërkon? p.sh. Golf 7, iPhone, banesë"}
                aria-label="Kërko shpallje"
                className="w-full bg-transparent text-white outline-none placeholder:text-white/40"
              />
            </label>
            <select className={field} value={city} onChange={(e) => setCity(e.target.value)} aria-label="Qyteti">
              <option value="">Të gjitha qytetet</option>
              {regionCities.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          )}
        </section>

        {isJobs && (
          <Link href="/paga" className="tp-box mt-5 flex items-center justify-between gap-3 rounded-2xl px-5 py-4">
            <span>
              <span className="tp-box-title block font-extrabold">Sa është paga neto?</span>
              <span className="tp-box-text block text-sm">Llogarite për Kosovë ose Luginë, nga paga bruto.</span>
            </span>
            <span className="shrink-0 font-bold text-[#f04b68]">Llogarite →</span>
          </Link>
        )}

        {/* KATEGORITE ME IKONA (Shit-Bli; te Pune jane te filtrat anash) */}
        {!isJobs && (
        <div className="mt-6 flex gap-3 overflow-x-auto pb-2 [scrollbar-width:none]">
          {CATS[mode].map((c) => (
            <button
              key={c.name}
              type="button"
              onClick={() => setCategory(category === c.name ? "" : c.name)}
              className="group flex w-[84px] shrink-0 flex-col items-center gap-2 text-center"
            >
              <span className={`flex h-14 w-14 items-center justify-center rounded-2xl border transition ${category === c.name ? "border-[#D41C3D] bg-[#D41C3D] text-white" : "tp-mk-cat border-white/10 bg-[#16191c] text-[#f04b68] group-hover:border-[#D41C3D]"}`}>
                <Icon d={c.icon} />
              </span>
              <span className={`text-xs font-semibold leading-tight ${category === c.name ? "text-[#f04b68]" : "text-white/75"}`}>{c.name}</span>
            </button>
          ))}
        </div>
        )}

        {/* PUBLIKIMI NE 3 HAPA */}
        {showForm && (
          <section id="tp-mk-form" className="tp-box mt-6 rounded-2xl p-5 sm:p-7">
            <div className="flex items-center justify-between">
              <h2 className="tp-box-title text-xl font-extrabold">{userId ? (isJobs ? "Posto ofertë pune" : "Shit diçka") : "Kyçu për të publikuar"}</h2>
              <button type="button" className="tp-box-text text-sm" onClick={() => setShowForm(false)} aria-label="Mbyll">✕</button>
            </div>

            {!userId ? (
              <div className="mt-4 max-w-lg space-y-3">
                <p className="tp-box-text text-sm">Pa fjalëkalim: të dërgojmë një kod 6-shifror.</p>
                <div className="flex gap-2">
                  <button type="button" className={method === "email" ? btn : "tp-box-btn2 rounded-xl px-5 py-3"} onClick={() => { setMethod("email"); setSent(false); }}>Me email</button>
                  <button type="button" className={method === "phone" ? btn : "tp-box-btn2 rounded-xl px-5 py-3"} onClick={() => { setMethod("phone"); setSent(false); }}>Me SMS</button>
                </div>
                <input className={field} type={method === "email" ? "email" : "tel"} placeholder={method === "email" ? "Emaili yt" : "+38344123456 ose +38163…"} value={contact} onChange={(e) => setContact(e.target.value)} />
                {sent && <input className={field} inputMode="numeric" maxLength={6} placeholder="Kodi 6-shifror" value={code} onChange={(e) => setCode(e.target.value)} />}
                <button type="button" className={btn} disabled={authBusy || (!sent && !contact) || (sent && code.length !== 6)} onClick={sent ? verify : sendCode}>
                  {authBusy ? "Duke pritur..." : sent ? "Verifiko kodin" : "Dërgo kodin"}
                </button>
              </div>
            ) : (
              <>
                <div className="mt-4 flex items-center gap-3">
                  <span className="tp-box-text text-xs font-bold">Hapi {step} nga 3</span>
                  <div className="h-1.5 flex-1 rounded-full bg-white/10">
                    <div className="h-1.5 rounded-full bg-[#D41C3D] transition-all" style={{ width: `${(step / 3) * 100}%` }} />
                  </div>
                </div>

                {step === 1 && (
                  <div className="mt-5">
                    <label className="tp-mk-drop flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-white/20 p-8 text-center hover:border-[#D41C3D]">
                      <span className="text-[#f04b68]"><Icon d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.5-2h6l1.5 2h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5v-9ZM12 10a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" size={34} /></span>
                      <b className="tp-box-title">{files.length ? "Shto edhe foto" : "Bëj foto ose zgjidh nga galeria"}</b>
                      <span className="tp-box-text text-xs">Deri në 5 foto · {isJobs ? "opsionale për punë" : "shpalljet me foto tërheqin më shumë blerës"}</span>
                      <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={(e) => pickFiles(e.target.files)} />
                    </label>
                    {previews.length > 0 && (
                      <div className="mt-3 flex gap-2 overflow-x-auto">
                        {previews.map((u, i) => (
                          <div key={u} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={u} alt="" className="h-full w-full object-cover" />
                            <button type="button" aria-label="Hiqe foton" onClick={() => setFiles(files.filter((_, j) => j !== i))} className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-xs text-white">✕</button>
                          </div>
                        ))}
                      </div>
                    )}
                    <button type="button" className={`${btn} mt-5 w-full`} disabled={!canNext1} onClick={() => setStep(2)}>Vazhdo →</button>
                  </div>
                )}

                {step === 2 && (
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <input className={`${field} sm:col-span-2`} placeholder={isJobs ? "Pozita, p.sh. Shitës/e në dyqan" : "Titulli, p.sh. Golf 7 2016, 1.6 TDI"} maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} />
                    <input className={field} type="number" min="0" step="1" placeholder={isJobs ? "Paga mujore € (rekomandohet)" : "Çmimi €"} value={price} onChange={(e) => setPrice(e.target.value)} />
                    <select className={field} value={formCity} onChange={(e) => setFormCity(e.target.value)} aria-label="Qyteti">
                      <optgroup label="Kosovë">{CITIES.kosove.map((c) => <option key={c}>{c}</option>)}</optgroup>
                      <optgroup label="Lugina e Preshevës">{CITIES.lugina.map((c) => <option key={c}>{c}</option>)}</optgroup>
                    </select>
                    <select className={`${field} sm:col-span-2`} value={formCategory} onChange={(e) => setFormCategory(e.target.value)} aria-label="Kategoria">
                      {CATS[mode].map((c) => <option key={c.name}>{c.name}</option>)}
                    </select>
                    {isJobs && (
                      <>
                        <select className={field} value={jobType} onChange={(e) => setJobType(e.target.value)} aria-label="Lloji i punës">
                          {JOB_TYPES.map((t) => <option key={t}>{t}</option>)}
                        </select>
                        <label className="tp-mk-field flex items-center justify-between gap-3 rounded-xl border border-[#353940] bg-[#171A1F] p-3">
                          <span className="text-sm">Punë në distancë (remote)</span>
                          <input type="checkbox" checked={remote} onChange={(e) => setRemote(e.target.checked)} className="h-5 w-5 accent-[#D41C3D]" />
                        </label>
                      </>
                    )}
                    {!isJobs && (
                      <label className="tp-mk-field flex items-center justify-between gap-3 rounded-xl border border-[#353940] bg-[#171A1F] p-3 sm:col-span-2">
                        <span className="inline-flex items-center gap-1.5 text-sm"><LineIcon name="plane" size={15} /> E sjell nga jashtë (Gjermani, Zvicër…)</span>
                        <input type="checkbox" checked={abroad} onChange={(e) => setAbroad(e.target.checked)} className="h-5 w-5 accent-[#D41C3D]" />
                      </label>
                    )}
                    {!isJobs && formCategory === "Vetura" && (
                      <>
                        <select className={field} value={carMake} onChange={(e) => setCarMake(e.target.value)} aria-label="Marka">
                          <option value="">Marka</option>
                          {CAR_MAKES.map((m) => <option key={m}>{m}</option>)}
                        </select>
                        <input className={field} placeholder="Modeli, p.sh. Golf 7" maxLength={40} value={carModel} onChange={(e) => setCarModel(e.target.value)} />
                        <input className={field} type="number" min="1970" max="2030" placeholder="Viti" value={carYear} onChange={(e) => setCarYear(e.target.value)} />
                        <input className={field} type="number" min="0" placeholder="Kilometrat" value={carKm} onChange={(e) => setCarKm(e.target.value)} />
                        <select className={field} value={carFuel} onChange={(e) => setCarFuel(e.target.value)} aria-label="Karburanti">
                          <option value="">Karburanti</option>
                          {CAR_FUELS.map((m) => <option key={m}>{m}</option>)}
                        </select>
                        <select className={field} value={carGearbox} onChange={(e) => setCarGearbox(e.target.value)} aria-label="Kambio">
                          <option value="">Kambio</option>
                          {CAR_GEARBOX.map((m) => <option key={m}>{m}</option>)}
                        </select>
                        {dealerId && <p className="text-sm text-[#97C459] sm:col-span-2">✓ Kjo veturë do të dalë me shenjën e autosallonit tënd.</p>}
                      </>
                    )}
                    <div className="flex gap-2 sm:col-span-2">
                      <button type="button" className="tp-box-btn2 rounded-xl px-5 py-3" onClick={() => setStep(1)}>←</button>
                      <button type="button" className={`${btn} flex-1`} disabled={!canNext2} onClick={() => setStep(3)}>Vazhdo →</button>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="mt-5 grid gap-3">
                    <textarea className={field} rows={4} maxLength={5000} placeholder={isJobs ? "Përshkrimi: detyrat, orari, kushtet…" : "Përshkrimi: gjendja, kilometrat, garancia…"} value={description} onChange={(e) => setDescription(e.target.value)} />
                    <input className={field} type="tel" placeholder="Telefoni për kontakt" value={phone} onChange={(e) => setPhone(e.target.value)} />
                    <input className={field} type="email" placeholder={isJobs ? "Emaili për aplikime" : "Emaili për kontakt"} value={email} onChange={(e) => setEmail(e.target.value)} />
                    <p className="tp-box-text -mt-1 text-xs">Mjafton njëra: telefoni ose emaili. Mund t&apos;i vendosësh edhe të dyja.</p>
                    <label className="grid gap-1.5 text-sm font-bold">
                      Sa ditë të qëndrojë shpallja?
                      <select className={field} value={days} onChange={(e) => setDays(e.target.value)}>
                        {["7", "14", "30", "60", "90"].map((d) => (
                          <option key={d} value={d}>{d} ditë{d === "30" ? " (rekomandohet)" : ""}</option>
                        ))}
                      </select>
                    </label>
                    {phone.trim() && <div className="grid grid-cols-2 gap-2">
                      <label className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border p-3 text-sm font-bold ${whatsapp ? "border-[#25D366] bg-[#25D366]/15 text-[#25D366]" : "border-white/15 text-white/60"}`}>
                        <input type="checkbox" className="hidden" checked={whatsapp} onChange={(e) => setWhatsapp(e.target.checked)} /> WhatsApp
                      </label>
                      <label className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border p-3 text-sm font-bold ${viber ? "border-[#7360F2] bg-[#7360F2]/15 text-[#8f7ff5]" : "border-white/15 text-white/60"}`}>
                        <input type="checkbox" className="hidden" checked={viber} onChange={(e) => setViber(e.target.checked)} /> Viber
                      </label>
                    </div>}
                    <p className="tp-box-text text-xs">Kontakti yt del publikisht vetëm pasi redaksia e miraton shpalljen.</p>
                    <div className="flex gap-2">
                      <button type="button" className="tp-box-btn2 rounded-xl px-5 py-3" onClick={() => setStep(2)}>←</button>
                      <button type="button" className={`${btn} flex-1`} disabled={posting} onClick={submit}>{posting ? "Duke ruajtur..." : "Publiko shpalljen"}</button>
                    </div>
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {message && <p role="status" className="tp-box my-5 rounded-xl p-4 text-sm">{message}</p>}

        {/* FILTRAT E VETURAVE */}
        {isCars && (
          <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-5">
            <select className={field} value={fMake} onChange={(e) => setFMake(e.target.value)} aria-label="Marka">
              <option value="">Të gjitha markat</option>
              {CAR_MAKES.map((m) => <option key={m}>{m}</option>)}
            </select>
            <input className={field} type="number" min="1970" placeholder="Viti nga" value={fYear} onChange={(e) => setFYear(e.target.value)} />
            <input className={field} type="number" min="0" placeholder="Çmimi deri €" value={fMax} onChange={(e) => setFMax(e.target.value)} />
            <select className={field} value={fFuel} onChange={(e) => setFFuel(e.target.value)} aria-label="Karburanti">
              <option value="">Karburanti</option>
              {CAR_FUELS.map((m) => <option key={m}>{m}</option>)}
            </select>
            <select className={field} value={fGear} onChange={(e) => setFGear(e.target.value)} aria-label="Kambio">
              <option value="">Kambio</option>
              {CAR_GEARBOX.map((m) => <option key={m}>{m}</option>)}
            </select>
          </div>
        )}

        {/* PUNË: filtrat anash (desktop) / butoni "Filtrat" (telefon) + PREMIUM ne krye */}
        {isJobs && (
          <div className="mt-8 grid gap-6 lg:grid-cols-[280px_1fr] lg:items-start">
            <aside className="lg:sticky lg:top-24">
              <button type="button" onClick={() => setFiltersOpen((v) => !v)} aria-expanded={filtersOpen} className="tp-box flex w-full items-center justify-between rounded-xl px-4 py-3 font-bold lg:hidden">
                <span className="inline-flex items-center gap-2">
                  <LineIcon name="sliders" className="text-[#f04b68]" /> Filtrat{activeFilters > 0 && <span className="rounded-full bg-[#D41C3D] px-2 text-xs text-white">{activeFilters}</span>}
                </span>
                <span className="text-white/50">{filtersOpen ? "▲" : "▼"}</span>
              </button>
              <div className={`tp-box mt-2 grid gap-4 rounded-2xl p-5 lg:mt-0 ${filtersOpen ? "" : "hidden lg:grid"}`}>
                <label className="grid gap-1.5 text-sm font-bold">
                  Kërko
                  <input className={field} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Pozita, kompania…" />
                </label>
                <label className="grid gap-1.5 text-sm font-bold">
                  Kategoria
                  <select className={field} value={category} onChange={(e) => setCategory(e.target.value)}>
                    <option value="">Të gjitha kategoritë</option>
                    {CATS[mode].map((c) => <option key={c.name}>{c.name}</option>)}
                  </select>
                </label>
                <label className="grid gap-1.5 text-sm font-bold">
                  Lloji
                  <select className={field} value={fType} onChange={(e) => setFType(e.target.value)}>
                    <option value="">Të gjitha llojet</option>
                    {JOB_TYPES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </label>
                <label className="grid gap-1.5 text-sm font-bold">
                  Qyteti
                  <select className={field} value={city} onChange={(e) => setCity(e.target.value)}>
                    <option value="">Të gjitha qytetet</option>
                    {regionCities.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </label>
                <label className="flex cursor-pointer items-center justify-between gap-3 text-sm font-bold">
                  Vetëm në distancë
                  <input type="checkbox" checked={fRemote} onChange={(e) => setFRemote(e.target.checked)} className="h-5 w-5 accent-[#D41C3D]" />
                </label>
                {activeFilters > 0 && (
                  <button type="button" onClick={clearFilters} className="tp-box-btn2 rounded-xl px-4 py-2.5 text-sm font-bold">Pastro filtrat</button>
                )}
              </div>
            </aside>

            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h2 className="text-2xl font-bold">
                  Ofertat e punës
                  {region !== "all" && <span className="text-[#f04b68]"> · {region === "kosove" ? "Kosovë" : "Lugina e Preshevës"}</span>}
                </h2>
                <span className="text-sm text-white/50">{visible.length} oferta</span>
              </div>

              {busy ? (
                <p className="py-16 text-center text-white/50">Duke ngarkuar ofertat...</p>
              ) : visible.length === 0 ? (
                <div className="tp-box mt-5 rounded-2xl p-10 text-center">
                  <p className="tp-box-title text-lg font-bold">{items.length ? "Asgjë për këtë kërkim." : "Ende s'ka oferta pune këtu."}</p>
                  <p className="tp-box-text mt-1 text-sm">{items.length ? "Provo filtra të tjerë." : "Bëhu i pari: oferta jote shihet nga mijëra lexues të Tempullit."}</p>
                  {items.length > 0 ? (
                    <button type="button" className="tp-box-btn2 mt-5 rounded-xl px-5 py-3 font-bold" onClick={clearFilters}>Pastro filtrat</button>
                  ) : (
                    <button className={`${btn} mt-5`} onClick={openForm}>+ Posto ofertë pune</button>
                  )}
                </div>
              ) : (
                <>
                  {premium.length > 0 && (
                    <>
                      <p className="mb-3 mt-5 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[.2em] text-[#f5b301]">★ Premium</p>
                      <div className="grid gap-3">{premium.map((x) => <JobRow key={x.id} x={x} />)}</div>
                      {regular.length > 0 && <p className="mb-3 mt-7 text-xs font-extrabold uppercase tracking-[.2em] text-white/50">Të gjitha ofertat</p>}
                    </>
                  )}
                  <div className={`grid gap-3 ${premium.length ? "" : "mt-5"}`}>{regular.map((x) => <JobRow key={x.id} x={x} />)}</div>
                </>
              )}
              <JobPlansBox id="planet" />
            </div>
          </div>
        )}

        {!isJobs && (<>
        {/* LISTA */}
        <div className="mt-8 flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="text-2xl font-bold">
            {isJobs ? "Ofertat e punës" : "Shpalljet e fundit"}
            {region !== "all" && <span className="text-[#f04b68]"> · {region === "kosove" ? "Kosovë" : "Lugina e Preshevës"}</span>}
          </h2>
          <span className="text-sm text-white/50">{visible.length} shpallje</span>
        </div>

        {busy ? (
          <p className="py-16 text-center text-white/50">Duke ngarkuar shpalljet...</p>
        ) : visible.length === 0 ? (
          <div className="tp-box mt-5 rounded-2xl p-10 text-center">
            <p className="tp-box-title text-lg font-bold">{items.length ? "Asgjë për këtë kërkim." : "Ende s'ka shpallje këtu."}</p>
            <p className="tp-box-text mt-1 text-sm">
              {items.length ? "Provo një qytet, rajon ose kategori tjetër." : "Bëhu i pari: shpallja jote shihet nga mijëra lexues të Tempullit në Kosovë dhe Luginë."}
            </p>
            <button className={`${btn} mt-5`} onClick={openForm}>+ {isJobs ? "Posto ofertë pune" : "Shit diçka"}</button>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {visible.map((x) => (
              <Link key={x.id} href={`/shpallje/${x.id}`} className="tp-mk-card group overflow-hidden rounded-2xl transition">
                <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-[#24272D] text-[#f04b68]">
                  {x.image_paths?.[0] ? (
                    isJobs ? (
                      <>
                        {/* oferta e punes eshte zakonisht poster: shfaqet e plote, me sfond te turbullt */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={imageUrl(x.image_paths[0])} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-xl" />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={imageUrl(x.image_paths[0])} alt={x.title} loading="lazy" className="relative h-full w-full object-contain" />
                      </>
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={imageUrl(x.image_paths[0])} alt={x.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                    )
                  ) : (
                    <Icon d={(CATS[mode].find((c) => c.name === x.category) || CATS[mode][CATS[mode].length - 1]).icon} size={34} />
                  )}
                  {x.from_abroad && <span className="absolute left-2 top-2 rounded-md bg-[#E6F1FB] inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold text-[#0C447C]"><LineIcon name="plane" size={12} /> Nga jashtë</span>}
                  {x.dealer_id && <span className="absolute bottom-2 left-2 rounded-md bg-[#EAF3DE] px-2 py-0.5 text-[11px] font-bold text-[#27500A]">✓ Autosallon</span>}
                </div>
                <div className="p-3 sm:p-4">
                  {x.price !== null && (
                    <p className="text-lg font-black sm:text-xl">
                      {x.price.toLocaleString("de-DE")} €{isJobs && <span className="text-xs font-semibold text-white/50"> /muaj</span>}
                    </p>
                  )}
                  <h3 className="mt-0.5 line-clamp-2 text-sm font-bold leading-snug sm:text-base">{x.title}</h3>
                  {carLine(x) && <p className="mt-1 text-xs text-white/55">{carLine(x)}</p>}
                  <p className="mt-1.5 flex items-center gap-1 text-xs text-white/50"><LineIcon name="pin" className="text-[#f04b68]" />{x.city} · {ago(x.created_at)}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
        </>)}
        {/* Kerkime te shpeshta – lidhje per lexuesit dhe per Google */}
        <nav aria-label="Kërkime të shpeshta" className="mt-14 border-t border-white/10 pt-8 text-sm">
          <p className="mb-3 text-xs font-bold uppercase tracking-[.2em] text-[#f04b68]">Kërkime të shpeshta</p>
          <div className="grid gap-6 sm:grid-cols-3">
            <div>
              <p className="mb-2 font-bold">Lugina e Preshevës</p>
              <ul className="space-y-1.5 text-white/60">
                {CITIES.lugina.map((c) => (
                  <li key={c}><Link href={`${isJobs ? "/pune" : "/shit-bli"}/${slugify(c)}`} className="hover:text-white">{isJobs ? "Punë" : "Shpallje"} në {c}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <p className="mb-2 font-bold">Kosovë</p>
              <ul className="space-y-1.5 text-white/60">
                {CITIES.kosove.slice(0, 8).map((c) => (
                  <li key={c}><Link href={`${isJobs ? "/pune" : "/shit-bli"}/${slugify(c)}`} className="hover:text-white">{isJobs ? "Punë" : "Shpallje"} në {c}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <p className="mb-2 font-bold">Kategoritë</p>
              <ul className="space-y-1.5 text-white/60">
                {CATS[mode].filter((c) => c.name !== "Tjetër").map((c) => (
                  <li key={c.name}><Link href={`${isJobs ? "/pune" : "/shit-bli"}/${slugify(c.name)}`} className="hover:text-white">{c.name}</Link></li>
                ))}
              </ul>
            </div>
          </div>
        </nav>
      </main>
      <Footer />
    </div>
  );
}
