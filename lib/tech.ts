/* Tempulli Tech: partneret (servise, mobile shop...), Tech Shop dhe Tempulli+ */
import { supabase } from "./supabase";

export const TECH = "#22C55E"; // ngjyra e Tempulli Tech

export type TechPartner = {
  id: string;
  user_id: string;
  name: string;
  slug: string;
  kind: string;
  city: string;
  address: string | null;
  phone: string;
  whatsapp: boolean;
  hours: string | null;
  services: string | null;
  description: string | null;
  logo_path: string | null;
  maps_url: string | null;
  featured: boolean;
  product_limit?: number;
  status: "pending" | "approved" | "rejected";
  created_at: string;
};

export type TechProduct = {
  id: string;
  partner_id: string;
  user_id: string;
  title: string;
  category: string;
  brand: string | null;
  condition: "I ri" | "I përdorur" | "I rinovuar";
  warranty: string | null;
  price: number | null;
  old_price?: number | null; // oferta: cmimi para zbritjes
  deal_until?: string | null;
  description: string | null;
  image_paths: string[];
  featured: boolean;
  status: "active" | "hidden" | "sold";
  created_at: string;
  tech_partners?: Pick<TechPartner, "name" | "slug" | "city" | "phone" | "whatsapp"> | null;
};

export type PlusItem = {
  id: string;
  kind: "event" | "podcast";
  title: string;
  place: string | null;
  starts_at: string | null;
  url: string | null;
  image_url: string | null;
  description: string | null;
};

export const PARTNER_KINDS = ["Mobile shop", "Servis telefonash", "Servis kompjuterësh", "Dyqan kompjuterësh", "Gaming", "Elektronikë", "Internet & IT"];
export const PRODUCT_CATEGORIES = ["Telefona", "Aksesorë", "Laptopë", "Kompjuterë", "Tableta", "Orë smart", "Audio", "Gaming", "Pjesë & riparim", "Tjetër"];
export const PRODUCT_CONDITIONS = ["I ri", "I përdorur", "I rinovuar"] as const;
export const BRANDS = ["Apple", "Samsung", "Xiaomi", "Huawei", "Google", "OnePlus", "Motorola", "Nokia", "Sony", "HP", "Lenovo", "Dell", "Asus", "Acer", "MSI", "JBL", "Tjetër"];

/* Temat e Tempulli Tech: secila ka faqen e vet (/teknologji/tema/ai ...) */
export const TECH_TOPICS: { slug: string; name: string; words: string[] }[] = [
  { slug: "ai", name: "AI", words: [" ai ", " ai-", "ai-ja", "ai-së", "inteligjenc", "chatgpt", "openai", "gemini", "claude", "nvidia", "robot"] },
  { slug: "telefona", name: "Telefona", words: ["iphone", "samsung", "telefon", "smartphone", "android", "xiaomi", "pixel", "apple"] },
  { slug: "vetura", name: "Vetura", words: ["tesla", "vetur", "makin", "elektrik", "porsche", "bmw", "mercedes", "audi", "škod", "skod"] },
  { slug: "lojera", name: "Lojëra", words: ["gta", "lojë", "lojëra", "playstation", "xbox", "nintendo", "gaming", "ishowspeed", "steam"] },
  { slug: "si-ta-besh", name: "Si ta bësh", words: ["si ta ", "si të ", "si mund", "udhëzues", "hap pas hapi", "këshilla", "truk"] },
  { slug: "mashtrime", name: "Mashtrime", words: ["mashtrim", "mashtrues", "scam", "phishing", "sms i rrem", "mesazh i rrem", "hak", "kujdes nga", "i rremë"] },
  { slug: "recensione", name: "Vlerësime", words: ["recension", "testuam", "e provuam", "vlerësim"] },
  { slug: "kompjutera", name: "Kompjutera", words: ["laptop", "kompjuter", "macbook", " pc ", "procesor", "intel", "amd", "rtx", "radeon", "windows"] },
  { slug: "krahasime", name: "Krahasime", words: ["krahasim", " vs ", " vs. ", "cili është më"] },
];
export const topicBySlug = (s: string) => TECH_TOPICS.find((t) => t.slug === s) || null;

export const techImage = (path: string) => supabase.storage.from("marketplace-images").getPublicUrl(path).data.publicUrl;

export function phoneLinks(phone: string) {
  const digits = phone.replace(/[^\d+]/g, "");
  const intl = digits.replace(/^\+/, "").replace(/^00/, "");
  return { tel: `tel:${digits}`, wa: (text: string) => `https://wa.me/${intl}?text=${encodeURIComponent(text)}` };
}

export const price = (n: number | null) => (n === null || n === undefined ? "Çmimi me marrëveshje" : `${Number(n).toLocaleString("de-DE")} €`);

export async function getPartners() {
  const { data } = await supabase.from("tech_partners").select("*").eq("status", "approved").order("featured", { ascending: false }).order("created_at", { ascending: true });
  return (data as TechPartner[] | null) || [];
}
export async function getPartnerBySlug(slug: string) {
  const { data } = await supabase.from("tech_partners").select("*").eq("slug", slug).eq("status", "approved").maybeSingle();
  return (data as TechPartner | null) ?? null;
}

const PRODUCT_SELECT = "*, tech_partners(name,slug,city,phone,whatsapp)";
export async function getProducts(limit = 200, partnerId?: string) {
  let q = supabase.from("tech_products").select(PRODUCT_SELECT).eq("status", "active");
  if (partnerId) q = q.eq("partner_id", partnerId);
  const { data } = await q.order("featured", { ascending: false }).order("created_at", { ascending: false }).limit(limit);
  return (data as TechProduct[] | null) || [];
}
export async function getProduct(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data } = await supabase.from("tech_products").select(PRODUCT_SELECT).eq("id", id).maybeSingle();
  return (data as TechProduct | null) ?? null;
}

export async function getPlus(): Promise<PlusItem[]> {
  const { data } = await supabase.from("tempulli_plus").select("*").eq("published", true).order("created_at", { ascending: false }).limit(20);
  return (data as PlusItem[] | null) || [];
}

/* ===== Telefonat (si GSMArena) ===== */
export type Device = {
  id: string;
  brand: string;
  model: string;
  slug: string;
  image_url: string | null;
  released: string | null;
  price_eur: number | null;
  os: string | null;
  display_size: number | null;
  display_type: string | null;
  resolution: string | null;
  refresh_hz: number | null;
  chipset: string | null;
  ram_gb: string | null;
  storage: string | null;
  main_camera: string | null;
  front_camera: string | null;
  battery_mah: number | null;
  charging: string | null;
  weight_g: number | null;
  has_5g: boolean;
  kind?: "telefon" | "laptop" | "tablet";
  gpu?: string | null;
  battery_wh?: number | null;
  popularity: number;
  created_at: string;
};

export const DEVICE_GROUPS: { title: string; rows: [keyof Device, string, (v: unknown) => string][] }[] = [
  { title: "Lansimi", rows: [["released", "Doli", String], ["price_eur", "Çmimi (rreth)", (v) => `${Number(v).toLocaleString("de-DE")} €`], ["os", "Sistemi", String]] },
  { title: "Ekrani", rows: [["display_size", "Madhësia", (v) => `${v}″`], ["display_type", "Lloji", String], ["resolution", "Rezolucioni", String], ["refresh_hz", "Rifreskimi", (v) => `${v} Hz`]] },
  { title: "Performanca", rows: [["chipset", "Procesori", String], ["gpu", "Grafika (GPU)", String], ["ram_gb", "RAM", (v) => `${v} GB`], ["storage", "Memoria", String]] },
  { title: "Kamera", rows: [["main_camera", "Kryesore", String], ["front_camera", "Selfie", String]] },
  { title: "Bateria", rows: [["battery_mah", "Kapaciteti", (v) => `${Number(v).toLocaleString("de-DE")} mAh`], ["battery_wh", "Kapaciteti", (v) => `${v} Wh`], ["charging", "Karikimi", String]] },
  { title: "Tjetër", rows: [["weight_g", "Pesha", (v) => `${v} g`], ["has_5g", "5G", (v) => (v ? "Po" : "Jo")]] },
];

export const deviceName = (d: Pick<Device, "brand" | "model">) => (d.model.toLowerCase().startsWith(d.brand.toLowerCase()) ? d.model : `${d.brand} ${d.model}`);

/* Markat qe nuk shfaqen ne portal (mbeten ne databaze, mund te rikthehen duke e hequr nga lista) */
export const HIDDEN_BRANDS: string[] = [];

/* "Telefonat" ne ballinen e Tech dhe ne faqen e telefonave: 2 modelet premium me te reja per secilen marke */
export const FEATURED_PHONES = [
  "apple-iphone-17-pro-max",
  "apple-iphone-17-pro",
  "samsung-galaxy-s26-ultra",
  "samsung-galaxy-s26-plus",
  "google-pixel-10-pro-xl",
  "google-pixel-10-pro",
];
export function featuredPhones(list: Device[]): Device[] {
  const bySlug = new Map(list.map((d) => [d.slug, d]));
  const picked = FEATURED_PHONES.map((s) => bySlug.get(s)).filter((d): d is Device => !!d);
  if (picked.length >= 4) return picked;
  // rezerve: 2 modelet premium me te reja per Apple, Samsung, Google
  const premium = /(pro max|pro xl|ultra|pro|\+|plus|fold)/i;
  return ["Apple", "Samsung", "Google"].flatMap((b) => list.filter((d) => d.brand === b && premium.test(d.model)).slice(0, 2));
}

const visible = (l: Device[]) => l.filter((d) => !HIDDEN_BRANDS.includes(d.brand));

export async function getDevices(limit = 500, kind: "telefon" | "laptop" | "tablet" | "all" = "telefon") {
  const base = () => supabase.from("tech_devices").select("*").eq("published", true).order("created_at", { ascending: false }).limit(limit);
  const { data, error } = kind === "all" ? await base() : await base().eq("kind", kind);
  // Para SQL 22 (pa kolonen "kind"): te gjithe jane telefona
  if (error && kind !== "laptop") {
    const r = await base();
    return visible((r.data as Device[] | null) || []);
  }
  return visible((data as Device[] | null) || []);
}
export async function getDevice(slug: string) {
  const { data } = await supabase.from("tech_devices").select("*").eq("slug", slug).eq("published", true).maybeSingle();
  const d = (data as Device | null) ?? null;
  return d && HIDDEN_BRANDS.includes(d.brand) ? null : d;
}
