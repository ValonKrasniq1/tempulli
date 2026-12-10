/* Profili i partnerit: /teknologji/partneret/[slug] */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import TechProductCard from "../../../../components/TechProductCard";
import { SITE_URL } from "../../../../lib/site";
import { getPartnerBySlug, getProducts, phoneLinks, techImage } from "../../../../lib/tech";

import LineIcon from "../../../../components/LineIcon";
export const revalidate = 300;
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getPartnerBySlug(slug);
  if (!p) return { title: "Partneri nuk u gjet", robots: { index: false } };
  const title = `${p.name} – ${p.kind} në ${p.city}`;
  const description = (p.description || `${p.name}: ${p.kind.toLowerCase()} në ${p.city}. Shërbimet, produktet, adresa, orari dhe kontakti.`).slice(0, 155);
  return { title, description, alternates: { canonical: `/teknologji/partneret/${p.slug}` }, openGraph: { title, description, images: p.logo_path ? [techImage(p.logo_path)] : [] } };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const p = await getPartnerBySlug(slug);
  if (!p) notFound();
  const products = await getProducts(60, p.id);
  const ph = phoneLinks(p.phone);
  const ld = {
    "@context": "https://schema.org",
    "@type": /servis/i.test(p.kind) ? "ElectronicsStore" : "Store",
    name: p.name,
    url: `${SITE_URL}/teknologji/partneret/${p.slug}`,
    telephone: p.phone,
    ...(p.logo_path ? { image: techImage(p.logo_path) } : {}),
    address: { "@type": "PostalAddress", streetAddress: p.address || undefined, addressLocality: p.city },
    ...(p.hours ? { openingHours: p.hours } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <main className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
        <Link href="/teknologji/partneret" className="tp-t-accent text-sm font-semibold">← Servise & dyqane</Link>
        <section className="tp-t-surface mt-4 rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-5">
            <span className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#16a34a] text-2xl font-black text-white tp-t-white">
              {p.logo_path ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={techImage(p.logo_path)} alt={p.name} className="h-full w-full object-cover" />
              ) : (
                p.name.slice(0, 2).toUpperCase()
              )}
            </span>
            <div className="min-w-0 flex-1">
              <h1 className="tp-t-title text-3xl font-black">{p.name} <span className="tp-t-accent" title="Partner i verifikuar">✓</span></h1>
              <p className="tp-t-text mt-1">{p.kind} · <LineIcon name="pin" /> {p.address ? `${p.address}, ` : ""}{p.city}</p>
              {p.hours && <p className="tp-t-text mt-0.5 text-sm"><LineIcon name="clock" /> {p.hours}</p>}
            </div>
            <div className="flex flex-wrap gap-2">
              <a href={ph.tel} className="tp-t-btn rounded-xl px-5 py-3 font-bold"><LineIcon name="phone" /> Thirr</a>
              {p.whatsapp && <a href={ph.wa("Përshëndetje, ju gjeta në Tempulli Tech")} target="_blank" rel="noopener noreferrer nofollow" className="rounded-xl bg-[#25D366] px-5 py-3 font-bold text-white tp-t-white">WhatsApp</a>}
              {p.maps_url && <a href={p.maps_url} target="_blank" rel="noopener noreferrer nofollow" className="tp-t-btn2 rounded-xl px-5 py-3 font-bold"><LineIcon name="map" /> Harta</a>}
            </div>
          </div>
          {p.services && (
            <div className="mt-5 flex flex-wrap gap-2">
              {p.services.split(",").map((s) => s.trim()).filter(Boolean).map((s) => (
                <span key={s} className="tp-t-chip rounded-full px-3 py-1 text-xs font-bold">{s}</span>
              ))}
            </div>
          )}
          {p.description && <p className="tp-t-text mt-5 max-w-3xl whitespace-pre-wrap">{p.description}</p>}
        </section>

        <h2 className="mt-10 text-2xl font-bold">Produktet</h2>
        {products.length === 0 ? (
          <p className="tp-box-text mt-4">Ende s&apos;ka produkte të publikuara.</p>
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {products.map((x) => <TechProductCard key={x.id} x={x} hidePartner />)}
          </div>
        )}
      </main>
    </>
  );
}
