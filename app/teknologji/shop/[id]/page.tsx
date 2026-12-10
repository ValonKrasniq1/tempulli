/* Produkti: /teknologji/shop/[id] – faqe SEO me Product JSON-LD dhe porosi ne WhatsApp */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ListingGallery from "../../../../components/ListingGallery";
import { SITE_URL } from "../../../../lib/site";
import { getProduct, phoneLinks, price, techImage } from "../../../../lib/tech";

import LineIcon from "../../../../components/LineIcon";
export const revalidate = 300;
type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const x = await getProduct(id);
  if (!x || x.status !== "active") return { title: "Produkti nuk u gjet", robots: { index: false } };
  const title = `${x.title} – ${price(x.price)}${x.tech_partners ? ` në ${x.tech_partners.city}` : ""}`;
  const description = (x.description || `${x.title}, ${x.condition.toLowerCase()}${x.warranty ? `, garanci ${x.warranty}` : ""}. Porosite te ${x.tech_partners?.name ?? "dyqani"}.`).slice(0, 155);
  return { title, description, alternates: { canonical: `/teknologji/shop/${x.id}` }, openGraph: { title, description, images: x.image_paths?.[0] ? [techImage(x.image_paths[0])] : [] } };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const x = await getProduct(id);
  if (!x || x.status !== "active" || !x.tech_partners) notFound();
  const shop = x.tech_partners;
  const ph = phoneLinks(shop.phone);
  const url = `${SITE_URL}/teknologji/shop/${x.id}`;
  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: x.title,
    ...(x.brand ? { brand: { "@type": "Brand", name: x.brand } } : {}),
    ...(x.image_paths?.length ? { image: x.image_paths.map(techImage) } : {}),
    ...(x.description ? { description: x.description } : {}),
    ...(x.price !== null
      ? {
          offers: {
            "@type": "Offer",
            url,
            price: x.price,
            priceCurrency: "EUR",
            availability: "https://schema.org/InStock",
            itemCondition: x.condition === "I ri" ? "https://schema.org/NewCondition" : x.condition === "I rinovuar" ? "https://schema.org/RefurbishedCondition" : "https://schema.org/UsedCondition",
            seller: { "@type": "Organization", name: shop.name },
          },
        }
      : {}),
  };
  const rows = [
    ["Kategoria", x.category],
    ["Marka", x.brand],
    ["Gjendja", x.condition],
    ["Garancia", x.warranty],
  ].filter((r) => r[1]) as [string, string][];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <main className="mx-auto max-w-[1100px] px-4 py-8 sm:px-6">
        <nav className="tp-t-muted text-sm">
          <Link href="/teknologji/shop" className="tp-t-accent font-semibold">Tech Shop</Link> / {x.category}
        </nav>
        <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <div>
            {x.image_paths?.length ? (
              <ListingGallery images={x.image_paths.map(techImage)} title={x.title} abroad={false} />
            ) : (
              <div className="tp-t-card flex aspect-square items-center justify-center rounded-2xl text-6xl"><LineIcon name="smartphone" /></div>
            )}
          </div>
          <div className="tp-t-surface h-fit rounded-3xl p-6">
            <h1 className="tp-t-title text-2xl font-black sm:text-3xl">{x.title}</h1>
            <p className="tp-t-accent mt-2 text-3xl font-black">{price(x.price)}</p>
            <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
              {rows.map(([k, v]) => (
                <div key={k} className="tp-t-card rounded-xl p-2.5">
                  <dt className="tp-t-muted text-xs">{k}</dt>
                  <dd className="tp-t-title font-bold">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-5 grid gap-2">
              {shop.whatsapp && (
                <a href={ph.wa(`Përshëndetje, e kam parë në Tempulli Tech: ${x.title} (${price(x.price)}). A është në dispozicion? ${url}`)} target="_blank" rel="noopener noreferrer nofollow" className="rounded-xl bg-[#25D366] px-5 py-3.5 text-center font-bold text-white tp-t-white">
                  Porosit në WhatsApp
                </a>
              )}
              <a href={ph.tel} className="tp-t-btn rounded-xl px-5 py-3.5 text-center font-bold"><LineIcon name="phone" /> Thirr dyqanin</a>
            </div>
            <Link href={`/teknologji/partneret/${shop.slug}`} className="tp-t-card mt-4 block rounded-xl p-3">
              <span className="tp-t-muted block text-xs">Shitet nga</span>
              <span className="tp-t-title font-extrabold">{shop.name} <span className="tp-t-accent">✓</span></span>
              <span className="tp-t-muted block text-xs"><LineIcon name="pin" /> {shop.city} · shiko të gjitha produktet →</span>
            </Link>
            <p className="tp-t-muted mt-4 text-xs">Tempulli nuk e shet produktin. Pagesa dhe dorëzimi bëhen direkt me dyqanin.</p>
          </div>
        </div>
        {x.description && (
          <section className="mt-8">
            <h2 className="text-xl font-bold">Përshkrimi</h2>
            <p className="tp-box-text mt-3 max-w-3xl whitespace-pre-wrap">{x.description}</p>
          </section>
        )}
      </main>
    </>
  );
}
