/* Profili i nje autosalloni: /autosallone/[slug] */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import EditorialNav from "../../../components/EditorialNav";
import Footer from "../../../components/Footer";
import { SITE_URL } from "../../../lib/site";
import { carLine, getDealerBySlug, getDealerListings, listingImage, regionOfCity } from "../../../lib/marketplace";

import LineIcon from "../../../components/LineIcon";
export const revalidate = 300;
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const d = await getDealerBySlug(slug);
  if (!d) return { title: "Autosalloni nuk u gjet", robots: { index: false } };
  const title = `${d.name} – Autosallon në ${d.city}`;
  const description = (d.description || `Veturat në shitje te ${d.name} në ${d.city}. Adresa, orari dhe kontakti.`).slice(0, 155);
  return {
    title,
    description,
    alternates: { canonical: `/autosallone/${d.slug}` },
    openGraph: { title, description, images: d.logo_path ? [listingImage(d.logo_path)] : [] },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const d = await getDealerBySlug(slug);
  if (!d) notFound();
  const cars = await getDealerListings(d.id);
  const digits = d.phone.replace(/[^\d+]/g, "");
  const intl = digits.replace(/^\+/, "").replace(/^00/, "");
  const ld = {
    "@context": "https://schema.org",
    "@type": "AutoDealer",
    name: d.name,
    url: `${SITE_URL}/autosallone/${d.slug}`,
    telephone: d.phone,
    ...(d.logo_path ? { image: listingImage(d.logo_path) } : {}),
    address: { "@type": "PostalAddress", streetAddress: d.address || undefined, addressLocality: d.city, addressCountry: regionOfCity(d.city) === "lugina" ? "RS" : "XK" },
    ...(d.hours ? { openingHours: d.hours } : {}),
  };

  return (
    <div className="min-h-screen bg-[#0B0D0F] text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <EditorialNav />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-5">
        <Link href="/autosallone" className="text-sm font-semibold text-[#F46B83]">← Autosallonet</Link>

        <section className="tp-box mt-4 rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-5">
            <span className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#24303f] text-2xl font-black">
              {d.logo_path ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={listingImage(d.logo_path)} alt={d.name} className="h-full w-full object-cover" />
              ) : (
                d.name.slice(0, 2).toUpperCase()
              )}
            </span>
            <div className="min-w-0 flex-1">
              <h1 className="tp-box-title text-3xl font-black">
                {d.name} <span className="text-[#97C459]" title="Autosallon i verifikuar">✓</span>
              </h1>
              <p className="tp-box-text mt-1"><LineIcon name="pin" /> {d.address ? `${d.address}, ` : ""}{d.city} · {cars.length} vetura</p>
              {d.hours && <p className="tp-box-text mt-0.5 text-sm"><LineIcon name="clock" /> {d.hours}</p>}
            </div>
            <div className="flex flex-wrap gap-2">
              <a href={`tel:${digits}`} className="rounded-xl bg-[#D41C3D] px-5 py-3 font-bold text-white"><LineIcon name="phone" /> Thirr</a>
              {d.whatsapp && (
                <a href={`https://wa.me/${intl}?text=${encodeURIComponent("Përshëndetje, ju gjeta në Tempulli")}`} target="_blank" rel="noopener noreferrer nofollow" className="rounded-xl bg-[#25D366] px-5 py-3 font-bold text-white">WhatsApp</a>
              )}
              {d.maps_url && (
                <a href={d.maps_url} target="_blank" rel="noopener noreferrer nofollow" className="tp-box-btn2 rounded-xl px-5 py-3 font-bold"><LineIcon name="map" /> Harta</a>
              )}
            </div>
          </div>
          {d.description && <p className="tp-box-text mt-5 max-w-3xl whitespace-pre-wrap">{d.description}</p>}
        </section>

        <h2 className="mt-10 text-2xl font-bold">Veturat në shitje</h2>
        {cars.length === 0 ? (
          <p className="mt-4 text-white/60">Ky autosallon s&apos;ka ende vetura të publikuara.</p>
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {cars.map((x) => (
              <Link key={x.id} href={`/shpallje/${x.id}`} className="tp-mk-card group overflow-hidden rounded-2xl">
                <div className="aspect-[4/3] bg-[#24272D]">
                  {x.image_paths?.[0] && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={listingImage(x.image_paths[0])} alt={x.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                  )}
                </div>
                <div className="p-3 sm:p-4">
                  {x.price !== null && <p className="text-lg font-black">{x.price.toLocaleString("de-DE")} €</p>}
                  <h3 className="line-clamp-2 text-sm font-bold sm:text-base">{x.title}</h3>
                  {carLine(x) && <p className="mt-1 text-xs text-white/55">{carLine(x)}</p>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
