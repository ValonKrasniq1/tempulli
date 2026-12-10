/* Faqet per Google sipas qytetit ose kategorise:
   /shit-bli/presheve  -> "Shpallje Shit–Bli në Preshevë"
   /shit-bli/vetura    -> "Vetura në shitje në Kosovë dhe Luginë"
   /pune/gjilan        -> "Punë në Gjilan"
   Kjo skedare perdoret nga app/shit-bli/[slug] dhe app/pune/[slug]. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TempulliMarketplace from "./TempulliMarketplace";
import { categoryBySlug, cityBySlug, getListings, landingText, type Kind } from "../lib/marketplace";

export function resolveLanding(kind: Kind, slug: string) {
  const city = cityBySlug(slug);
  const category = city ? null : categoryBySlug(kind, slug);
  if (!city && !category) return null;
  return { city, category };
}

export async function landingMetadata(kind: Kind, slug: string): Promise<Metadata> {
  const f = resolveLanding(kind, slug);
  if (!f) return { title: "Faqja nuk u gjet", robots: { index: false } };
  const t = landingText(kind, f);
  const base = kind === "jobs" ? "/pune" : "/shit-bli";
  // Faqe pa asnje shpallje nuk dergohet ne Google (perndryshe e quan "faqe bosh")
  const has = (await getListings(kind, f, 1)).length > 0;
  return {
    title: t.title,
    description: t.description,
    alternates: { canonical: `${base}/${slug}` },
    ...(has ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function LandingPage({ kind, slug }: { kind: Kind; slug: string }) {
  const f = resolveLanding(kind, slug);
  if (!f) notFound();
  const items = await getListings(kind, f);
  const t = landingText(kind, f);
  return <TempulliMarketplace mode={kind} initialItems={items} initialCity={f.city} initialCategory={f.category} heading={t.h1} intro={t.description} />;
}
