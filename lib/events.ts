import { supabase } from "./supabase";

/* Eventet ne Kosove (SQL 25). Publiku sheh vetem te miratuarat. */
export const EVENT_CATEGORIES = ["Tech", "Biznes", "Edukim", "Kulturë", "Muzikë", "Sport", "Festival", "Tjetër"] as const;
export const EVENT_CITIES = ["Prishtinë", "Prizren", "Pejë", "Gjakovë", "Ferizaj", "Gjilan", "Mitrovicë", "Podujevë", "Vushtrri", "Preshevë", "Bujanoc", "Medvegjë", "Online"];

export type EventItem = {
  id: string;
  title: string;
  category: string;
  city: string;
  venue: string | null;
  starts_at: string;
  ends_at: string | null;
  url: string | null;
  image_url: string | null;
  description: string | null;
  organizer: string | null;
  price: string | null;
  featured: boolean;
};

const COLS = "id,title,category,city,venue,starts_at,ends_at,url,image_url,description,organizer,price,featured";

export async function getUpcomingEvents(f: { category?: string; city?: string; limit?: number } = {}): Promise<EventItem[]> {
  // eventet qe nuk kane mbaruar (fillojne sot ose me vone)
  const since = new Date(Date.now() - 12 * 3600 * 1000).toISOString();
  let q = supabase.from("events").select(COLS).eq("status", "approved").gte("starts_at", since);
  if (f.category) q = q.eq("category", f.category);
  if (f.city) q = q.eq("city", f.city);
  const { data } = await q.order("starts_at", { ascending: true }).limit(f.limit ?? 120);
  return (data as EventItem[] | null) || [];
}

const TZ = "Europe/Belgrade";
export const eventDay = (iso: string) => new Intl.DateTimeFormat("sq-AL", { weekday: "short", day: "numeric", month: "short", timeZone: TZ }).format(new Date(iso));
export const eventTime = (iso: string) => new Intl.DateTimeFormat("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: TZ }).format(new Date(iso));
export const eventMonth = (iso: string) => new Intl.DateTimeFormat("sq-AL", { month: "long", year: "numeric", timeZone: TZ }).format(new Date(iso));
export function eventParts(iso: string) {
  const d = new Date(iso);
  const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("sq-AL", { ...o, timeZone: TZ }).format(d).replace(/[.,]/g, "");
  return { wd: f({ weekday: "short" }), day: f({ day: "numeric" }), mon: f({ month: "short" }) };
}
