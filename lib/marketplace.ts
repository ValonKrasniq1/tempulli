/* Te dhenat e perbashketa te Shit–Bli & Punë (punojne edhe ne server, per Google). */
import { supabase } from "./supabase";

export type Kind = "jobs" | "market";
export type Region = "all" | "kosove" | "lugina";
export type Listing = {
  id: string;
  kind: Kind;
  title: string;
  description: string;
  category: string;
  city: string;
  price: number | null;
  contact_phone: string;
  contact_email?: string | null;
  expires_at?: string | null;
  image_paths: string[] | null;
  created_at: string;
  status: string;
  from_abroad?: boolean | null;
  contact_whatsapp?: boolean | null;
  contact_viber?: boolean | null;
  dealer_id?: string | null;
  car_make?: string | null;
  car_model?: string | null;
  car_year?: number | null;
  car_km?: number | null;
  car_fuel?: string | null;
  car_gearbox?: string | null;
  is_premium?: boolean | null;
  job_type?: string | null;
  remote?: boolean | null;
};

export type Dealer = {
  id: string;
  user_id: string;
  name: string;
  slug: string;
  city: string;
  address: string | null;
  phone: string;
  whatsapp: boolean;
  hours: string | null;
  description: string | null;
  logo_path: string | null;
  maps_url: string | null;
  status: "pending" | "approved" | "rejected";
  created_at: string;
};

export const CAR_MAKES = ["Audi", "BMW", "Citroën", "Dacia", "Fiat", "Ford", "Honda", "Hyundai", "Kia", "Mazda", "Mercedes-Benz", "Nissan", "Opel", "Peugeot", "Renault", "Seat", "Škoda", "Toyota", "Volkswagen", "Volvo", "Tjetër"];
export const JOB_TYPES = ["Kohë e plotë", "Gjysmë kohe", "Praktikë", "Sezonale", "Me projekt"];
export const CAR_FUELS = ["Dizel", "Benzinë", "Hibrid", "Elektrike", "Gaz (LPG)"];
export const CAR_GEARBOX = ["Manual", "Automatik"];

/** "148.000 km · Dizel · Automatik" */
export function carLine(x: Listing) {
  return [x.car_year, x.car_km != null ? `${x.car_km.toLocaleString("de-DE")} km` : null, x.car_fuel, x.car_gearbox].filter(Boolean).join(" · ");
}

export async function getDealers() {
  const { data } = await supabase.from("autosallone").select("*").eq("status", "approved").order("name");
  return (data as Dealer[]) || [];
}

export async function getDealerBySlug(slug: string) {
  const { data } = await supabase.from("autosallone").select("*").eq("slug", slug).eq("status", "approved").maybeSingle();
  return (data as Dealer | null) ?? null;
}

export async function getDealerListings(dealerId: string) {
  const { data } = await supabase.from("marketplace_listings").select("*").eq("dealer_id", dealerId).eq("status", "approved").order("created_at", { ascending: false }).limit(200);
  return ((data as Listing[]) || []).filter((x) => isLive(x));
}

export const CITIES: Record<Exclude<Region, "all">, string[]> = {
  kosove: ["Prishtinë", "Prizren", "Pejë", "Ferizaj", "Gjilan", "Gjakovë", "Mitrovicë", "Podujevë", "Fushë Kosovë", "Vushtrri", "Suharekë", "Rahovec", "Kamenicë", "Viti", "Lipjan", "Drenas", "Kaçanik", "Malishevë", "Skenderaj", "Istog", "Klinë", "Deçan", "Dragash", "Shtime", "Obiliq", "Hani i Elezit"],
  lugina: ["Preshevë", "Bujanoc", "Medvegjë"],
};
export const ALL_CITIES = [...CITIES.kosove, ...CITIES.lugina];
export const regionOfCity = (c: string): Exclude<Region, "all"> => (CITIES.lugina.includes(c) ? "lugina" : "kosove");

export const CATEGORY_NAMES: Record<Kind, string[]> = {
  market: ["Vetura", "Patundshmëri", "Teknologji", "Shtëpi", "Moda", "Shërbime", "Tjetër"],
  jobs: ["Shitje", "Gastronomi", "Teknologji", "Administratë", "Marketing", "Shëndetësi", "Sezonale & Jashtë", "Tjetër"],
};

/** "Fushë Kosovë" -> "fushe-kosove", "Shëndetësi" -> "shendetesi" */
export function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/ë/g, "e")
    .replace(/ç/g, "c")
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const cityBySlug = (slug: string) => ALL_CITIES.find((c) => slugify(c) === slug) || null;
export const categoryBySlug = (kind: Kind, slug: string) => CATEGORY_NAMES[kind].find((c) => slugify(c) === slug) || null;

/** Tekstet per faqet e qyteteve/kategorive (titulli ne Google). */
export function landingText(kind: Kind, f: { city?: string | null; category?: string | null }) {
  const where = f.city ? ` në ${f.city}` : " në Kosovë dhe Luginë";
  if (kind === "jobs") {
    const what = f.category && f.category !== "Tjetër" ? `Punë – ${f.category}` : "Punë";
    return {
      h1: `${what}${where}`,
      // titulli i shkurter (Google pret mbi ~60 shkronja)
      title: `${what}${where}`.length > 44 ? `${what}${where}` : `${what}${where} – Oferta pune`,
      description: `Ofertat më të fundit të punës${where}${f.category ? ` (${f.category})` : ""}. Me pagë, qytet dhe kontakt direkt. Posto falas ofertën tënde në Tempulli.`,
    };
  }
  const what =
    f.category === "Vetura" ? "Vetura në shitje" : f.category === "Patundshmëri" ? "Banesa, shtëpi dhe toka" : f.category ? `${f.category} në shitje` : "Shpallje Shit–Bli";
  return {
    h1: `${what}${where}`,
    title: `${what}${where}`.length > 44 ? `${what}${where}` : `${what}${where} | Shit–Bli`,
    description: `${what}${where}: shpallje të miratuara me foto, çmim dhe kontakt me WhatsApp/Viber. Shit falas në Tempulli.`,
  };
}

/** Shpallja eshte ende aktive? (pa afat, ose afati s'ka kaluar) */
export const isLive = (x: { expires_at?: string | null }, now = Date.now()) => !x.expires_at || Date.parse(x.expires_at) > now;
/** "edhe 26 ditë" / "skadon sot" */
export function daysLeft(expires: string, now = Date.now()) {
  const d = Math.ceil((Date.parse(expires) - now) / 864e5);
  return d <= 0 ? "skadon sot" : d === 1 ? "edhe 1 ditë" : `edhe ${d} ditë`;
}

export const listingImage = (path: string) => supabase.storage.from("marketplace-images").getPublicUrl(path).data.publicUrl;

export async function getListings(kind: Kind, f: { city?: string | null; category?: string | null } = {}, limit = 200) {
  let q = supabase.from("marketplace_listings").select("*").eq("kind", kind).eq("status", "approved");
  if (f.city) q = q.eq("city", f.city);
  if (f.category) q = q.eq("category", f.category);
  const { data } = await q.order("created_at", { ascending: false }).limit(limit);
  return ((data as Listing[]) || []).filter((x) => isLive(x));
}

export async function getListing(id: string) {
  if (!/^[a-f0-9-]{36}$/i.test(id)) return null;
  const { data } = await supabase.from("marketplace_listings").select("*").eq("id", id).eq("status", "approved").maybeSingle();
  const x = (data as Listing | null) ?? null;
  return x && isLive(x) ? x : null;
}

/** Titulli i shpalljes per Google: "Golf 7 2016 – 7.900 € – Preshevë" */
export function listingSeoTitle(x: Listing) {
  const price = x.price !== null ? ` – ${x.price.toLocaleString("de-DE")} €${x.kind === "jobs" ? "/muaj" : ""}` : "";
  return `${x.title}${price} – ${x.city}`;
}
