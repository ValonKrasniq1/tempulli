import { jobsEnabled, marketEnabled } from "../lib/features";
import type { MetadataRoute } from "next";
import { supabase } from "../lib/supabase";
import { SITE_URL, SECTIONS } from "../lib/site";
import { ALL_CITIES, CATEGORY_NAMES, slugify } from "../lib/marketplace";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { data: posts } = await supabase
    .from("posts")
    .select("*")
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .limit(10000);

  const now = new Date();

  const sections: MetadataRoute.Sitemap = SECTIONS.map((s) => ({
    url: `${SITE_URL}${s.path}`,
    lastModified: now,
    changeFrequency: "hourly",
    priority: 0.8,
  }));

  const seen = new Set<string>();
  type SitemapPost = { slug: string | null; created_at: string; updated_at?: string | null; image_url?: string | null };
  const unique = ((posts || []) as SitemapPost[]).filter((post) => {
    if (!post.slug || seen.has(post.slug)) return false;
    seen.add(post.slug);
    return true;
  });

  const articles: MetadataRoute.Sitemap = unique.map((post) => ({
    url: `${SITE_URL}/${post.slug}`,
    lastModified: post.updated_at || post.created_at,
    changeFrequency: "daily",
    priority: 0.7,
    ...(post.image_url ? { images: [post.image_url] } : {}),
  }));

  // Shit–Bli & Punë: faqet kryesore, qytetet, kategorite dhe cdo shpallje e miratuar
  const { data: listings } = await supabase
    .from("marketplace_listings")
    .select("*")
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(5000);
  const [jobsOn, marketOn] = await Promise.all([jobsEnabled(), marketEnabled()]);
  const nowMs = Date.now();
  const L = ((listings as { id: string; kind: string; city: string; category: string; created_at: string; expires_at?: string | null }[] | null) || [])
    .filter((l) => (!l.expires_at || Date.parse(l.expires_at) > nowMs) && (l.kind === "jobs" ? jobsOn : marketOn));
  // vetem faqet e qyteteve/kategorive qe kane te pakten nje shpallje
  const landing = new Set<string>();
  for (const l of L) {
    const base = l.kind === "jobs" ? "/pune" : "/shit-bli";
    if (ALL_CITIES.includes(l.city)) landing.add(`${base}/${slugify(l.city)}`);
    const cats = l.kind === "jobs" ? CATEGORY_NAMES.jobs : CATEGORY_NAMES.market;
    if (cats.includes(l.category) && l.category !== "Tjetër") landing.add(`${base}/${slugify(l.category)}`);
  }
  const { data: dealers } = await supabase.from("autosallone").select("slug,created_at").eq("status", "approved");
  const { data: tp } = await supabase.from("tech_partners").select("slug").eq("status", "approved");
  const { data: tprod } = await supabase.from("tech_products").select("id").eq("status", "active").limit(5000);
  const { data: tdev } = await supabase.from("tech_devices").select("slug").eq("published", true).limit(5000);
  const tech: MetadataRoute.Sitemap = [
    ...["/moti", "/shengen", "/rryma", "/nafta"].map((p) => ({ url: `${SITE_URL}${p}`, lastModified: now, changeFrequency: "daily" as const, priority: 0.8 })),
    ...["/sport/lajmet", ...["futboll", "kombetarja", "superliga", "champions-league", "shqiptaret-ne-bote", "basketboll", "lugina", "formula-1", "tenis", "boks-mma"].map((s) => `/sport/tema/${s}`)].map((p) => ({ url: `${SITE_URL}${p}`, lastModified: now, changeFrequency: "daily" as const, priority: 0.7 })),
    ...["/teknologji/telefona", "/teknologji/krahaso", "/teknologji/kompjutera"].map((p) => ({ url: `${SITE_URL}${p}`, lastModified: now, changeFrequency: "daily" as const, priority: 0.7 })),
    ...((tdev as { slug: string }[] | null) || []).map((d) => ({ url: `${SITE_URL}/teknologji/telefona/${d.slug}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.6 })),
    ...["/teknologji/shop", "/teknologji/partneret", ...["ai", "telefona", "vetura", "lojera", "recensione", "kompjutera", "krahasime"].map((s) => `/teknologji/tema/${s}`)].map((p) => ({ url: `${SITE_URL}${p}`, lastModified: now, changeFrequency: "daily" as const, priority: 0.7 })),
    ...((tp as { slug: string }[] | null) || []).map((d) => ({ url: `${SITE_URL}/teknologji/partneret/${d.slug}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.6 })),
    ...((tprod as { id: string }[] | null) || []).map((d) => ({ url: `${SITE_URL}/teknologji/shop/${d.id}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.5 })),
  ];
  const market: MetadataRoute.Sitemap = [
    ...tech,
    ...((dealers as { slug: string; created_at: string }[] | null) || []).map((d) => ({ url: `${SITE_URL}/autosallone/${d.slug}`, lastModified: now, changeFrequency: "daily" as const, priority: 0.7 })),
    ...[...(marketOn ? ["/shit-bli"] : []), ...(jobsOn ? ["/pune"] : [])].map((p) => ({ url: `${SITE_URL}${p}`, lastModified: now, changeFrequency: "hourly" as const, priority: 0.8 })),
    ...[...landing].map((p) => ({ url: `${SITE_URL}${p}`, lastModified: now, changeFrequency: "daily" as const, priority: 0.6 })),
    ...L.map((l) => ({
      url: `${SITE_URL}/shpallje/${l.id}`,
      lastModified: l.created_at,
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
  ];

  return [
    { url: SITE_URL, lastModified: now, changeFrequency: "always", priority: 1 },
    ...sections,
    ...market,
    ...articles,
  ];
}
