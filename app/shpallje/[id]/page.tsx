/* Faqja e nje shpalljeje – e gatshme per Google:
   titull dhe pershkrim per cdo shpallje, foto per Google Images,
   te dhena te strukturuara: JobPosting (Google for Jobs) per punet, Product per mallrat. */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import EditorialNav from "../../../components/EditorialNav";
import Footer from "../../../components/Footer";
import ListingGallery from "../../../components/ListingGallery";
import { SITE_URL } from "../../../lib/site";
import LineIcon from "../../../components/LineIcon";
import { jobsEnabled, marketEnabled } from "../../../lib/features";
import { carLine, daysLeft, getListing, isLive, listingImage, listingSeoTitle, regionOfCity, slugify, type Dealer, type Listing } from "../../../lib/marketplace";
import { supabase } from "../../../lib/supabase";

export const revalidate = 300;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const x = await getListing(id);
  if (!x) return { title: "Shpallja nuk u gjet", robots: { index: false } };
  const title = listingSeoTitle(x);
  const description = x.description.replace(/\s+/g, " ").slice(0, 155);
  const images = (x.image_paths || []).slice(0, 1).map(listingImage);
  return {
    title,
    description,
    alternates: { canonical: `/shpallje/${x.id}` },
    openGraph: { title, description, images, type: "website", url: `${SITE_URL}/shpallje/${x.id}` },
  };
}

function structuredData(x: Listing) {
  const url = `${SITE_URL}/shpallje/${x.id}`;
  const images = (x.image_paths || []).map(listingImage);
  const country = regionOfCity(x.city) === "lugina" ? "RS" : "XK";
  if (x.kind === "jobs") {
    const valid = x.expires_at || new Date(Date.parse(x.created_at) + 30 * 864e5).toISOString();
    return {
      "@context": "https://schema.org",
      "@type": "JobPosting",
      title: x.title,
      description: x.description.replace(/\n/g, "<br>"),
      datePosted: x.created_at,
      validThrough: valid,
      employmentType: ({ "Gjysmë kohe": "PART_TIME", "Praktikë": "INTERN", "Sezonale": "TEMPORARY", "Me projekt": "CONTRACTOR" } as Record<string, string>)[x.job_type || ""] || "FULL_TIME",
      ...(x.remote ? { jobLocationType: "TELECOMMUTE", applicantLocationRequirements: { "@type": "Country", name: "Kosovo" } } : {}),
      hiringOrganization: { "@type": "Organization", name: `Punëdhënës në ${x.city}`, sameAs: url },
      jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: x.city, addressCountry: country } },
      ...(x.price !== null
        ? { baseSalary: { "@type": "MonetaryAmount", currency: "EUR", value: { "@type": "QuantitativeValue", value: x.price, unitText: "MONTH" } } }
        : {}),
      directApply: false,
      url,
    };
  }
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: x.title,
    description: x.description,
    category: x.category,
    ...(images.length ? { image: images } : {}),
    ...(x.price !== null
      ? {
          offers: {
            "@type": "Offer",
            price: x.price,
            priceCurrency: "EUR",
            availability: "https://schema.org/InStock",
            itemCondition: "https://schema.org/UsedCondition",
            url,
            areaServed: x.city,
          },
        }
      : {}),
  };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const item = await getListing(id);
  if (!item) notFound();
  if (!(await (item.kind === "jobs" ? jobsEnabled() : marketEnabled()))) notFound();

  let dealer: Pick<Dealer, "name" | "slug"> | null = null;
  if (item.dealer_id) {
    const { data } = await supabase.from("autosallone").select("name,slug").eq("id", item.dealer_id).eq("status", "approved").maybeSingle();
    dealer = (data as Pick<Dealer, "name" | "slug"> | null) ?? null;
  }
  const digits = (item.contact_phone || "").replace(/[^\d+]/g, "");
  const mail = (item.contact_email || "").trim();
  const subject = item.kind === "jobs" ? `Aplikim: ${item.title}` : `Për shpalljen: ${item.title}`;
  const intl = digits.replace(/^\+/, "").replace(/^00/, "");
  const back = item.kind === "jobs" ? "/pune" : "/shit-bli";
  const citySlug = slugify(item.city);
  const catSlug = slugify(item.category);
  // Pune te ngjashme: e njejta kategori, pastaj i njejti qytet
  let similar: Listing[] = [];
  if (item.kind === "jobs") {
    const { data } = await supabase
      .from("marketplace_listings")
      .select("*")
      .eq("kind", "jobs")
      .eq("status", "approved")
      .neq("id", item.id)
      .or(`category.eq.${item.category},city.eq.${item.city}`)
      .order("created_at", { ascending: false })
      .limit(20);
    similar = ((data as Listing[]) || [])
      .filter((x) => isLive(x))
      .sort((a, b) => Number(b.category === item.category) - Number(a.category === item.category))
      .slice(0, 6);
  }
  const pageUrl = `${SITE_URL}/shpallje/${item.id}`;

  return (
    <div className="min-h-screen bg-[#0B0D0F] text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData(item)).replace(/</g, "\\u003c") }} />
      <EditorialNav />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {/* Rruga (breadcrumbs) – edhe per Google */}
        <nav aria-label="Rruga" className="flex flex-wrap gap-1.5 text-sm text-white/60">
          <Link href={back} className="font-semibold text-[#F46B83]">{item.kind === "jobs" ? "Punë" : "Shit–Bli"}</Link>
          <span>›</span>
          <Link href={`${back}/${citySlug}`} className="hover:text-white">{item.city}</Link>
          <span>›</span>
          <Link href={`${back}/${catSlug}`} className="hover:text-white">{item.category}</Link>
        </nav>

        <article className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div>
            <ListingGallery images={(item.image_paths || []).map(listingImage)} title={item.title} abroad={!!item.from_abroad} />
            <h2 className="mt-6 text-lg font-extrabold">Përshkrimi</h2>
            <p className="mt-2 whitespace-pre-wrap leading-relaxed text-white/80">{item.description}</p>
          </div>

          <aside className="tp-box h-fit rounded-2xl p-6 lg:sticky lg:top-24">
            <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[#F46B83]">
              {item.category}
              {item.is_premium && <span className="rounded-full bg-[#f5b301]/15 px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#f5b301]">★ Premium</span>}
            </p>
            <h1 className="tp-box-title mt-1 text-2xl font-black leading-tight">{item.title}</h1>
            {item.price !== null && (
              <p className="tp-box-title mt-3 text-3xl font-black">
                {item.price.toLocaleString("de-DE")} €{item.kind === "jobs" && <span className="text-sm font-semibold opacity-60"> /muaj</span>}
              </p>
            )}
            {carLine(item) && <p className="tp-box-text mt-2 font-semibold">{[item.car_make, item.car_model].filter(Boolean).join(" ")} · {carLine(item)}</p>}
            {dealer && (
              <Link href={`/autosallone/${dealer.slug}`} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#EAF3DE] px-3 py-1.5 text-sm font-bold text-[#27500A]">
                ✓ {dealer.name} · shiko të gjitha veturat →
              </Link>
            )}
            <p className="tp-box-text mt-2 flex items-center gap-1.5 text-sm">
              <LineIcon name="pin" size={15} className="text-[#f04b68]" /> {item.city} · {new Date(item.created_at).toLocaleDateString("sq-AL", { day: "numeric", month: "long" })}
            </p>
            {item.kind === "jobs" && (item.job_type || item.remote) && (
              <div className="mt-3 flex flex-wrap gap-1.5 text-xs font-semibold">
                {item.job_type && <span className="tp-box-text rounded-full border border-white/15 px-2.5 py-1">{item.job_type}</span>}
                {item.remote && <span className="tp-box-text rounded-full border border-white/15 px-2.5 py-1">Në distancë</span>}
              </div>
            )}
            {item.expires_at && (
              <p className="tp-box-text mt-1 flex flex-wrap items-center gap-1.5 text-sm">
                <LineIcon name="calendar" size={15} className="text-[#f04b68]" /> Afati: <b>{new Date(item.expires_at).toLocaleDateString("sq-AL", { day: "numeric", month: "long", year: "numeric" })}</b> · {daysLeft(item.expires_at)}
              </p>
            )}

            <div className="mt-5 grid gap-2">
              {digits && <a href={`tel:${digits}`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D41C3D] px-5 py-3 text-center font-bold text-white"><LineIcon name="phone" size={18} /> Thirr {item.contact_phone}</a>}
              {mail && (
                <a href={`mailto:${mail}?subject=${encodeURIComponent(subject)}`} className={`rounded-xl px-5 py-3 text-center font-bold ${digits ? "tp-box-btn2" : "bg-[#D41C3D] text-white"}`}>
                  <span className="inline-flex items-center gap-2"><LineIcon name="mail" size={18} /> {item.kind === "jobs" ? "Apliko me email" : "Dërgo email"}</span>
                  <span className="mt-0.5 block text-xs font-semibold opacity-70">{mail}</span>
                </a>
              )}
              {digits && item.contact_whatsapp && (
                <a
                  href={`https://wa.me/${intl}?text=${encodeURIComponent(`Përshëndetje, për shpalljen "${item.title}" në Tempulli`)}`}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="rounded-xl bg-[#25D366] px-5 py-3 text-center font-bold text-white"
                >
                  WhatsApp
                </a>
              )}
              {digits && item.contact_viber && (
                <a href={`viber://chat?number=%2B${intl}`} rel="nofollow" className="rounded-xl bg-[#7360F2] px-5 py-3 text-center font-bold text-white">
                  Viber
                </a>
              )}
            </div>

            {/* Ndaje */}
            <div className="mt-5 border-t border-white/10 pt-4">
              <p className="tp-box-text mb-2 text-xs font-bold uppercase tracking-wider">{item.kind === "jobs" ? "Ndaje këtë punë" : "Ndaje shpalljen"}</p>
              <div className="flex gap-2">
                {[
                  { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pageUrl)}`, t: "f" },
                  { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(pageUrl)}`, t: "in" },
                  { label: "X", href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(item.title)}`, t: "X" },
                  { label: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${item.title} ${pageUrl}`)}`, t: "wa" },
                ].map((b) => (
                  <a key={b.label} href={b.href} target="_blank" rel="noopener noreferrer nofollow" aria-label={`Ndaje në ${b.label}`} className="tp-box-btn2 flex h-10 w-10 items-center justify-center rounded-full text-xs font-black">
                    {b.t}
                  </a>
                ))}
              </div>
            </div>
            {item.kind !== "jobs" && (
              <div className="tp-box-text mt-5 rounded-xl border border-white/10 p-4 text-xs leading-relaxed">
                <b>Bli në mënyrë të sigurt:</b> takohuni në vend publik, kontrolloni mallin para pagesës dhe mos dërgoni para paraprakisht.
              </div>
            )}
          </aside>
        </article>

        {similar.length > 0 && (
          <section className="mt-12" aria-label="Punë të ngjashme">
            <h2 className="mb-4 text-xl font-extrabold">Punë të ngjashme</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {similar.map((x) => (
                <Link key={x.id} href={`/shpallje/${x.id}`} className="tp-mk-card group flex items-center gap-3 rounded-2xl p-3">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white text-[#f04b68]">
                    {x.image_paths?.[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={listingImage(x.image_paths[0])} alt="" loading="lazy" className="h-full w-full object-contain p-1" />
                    ) : (
                      <LineIcon name="briefcase" size={22} />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="line-clamp-1 font-extrabold group-hover:text-[#f04b68]">{x.title}</p>
                    <p className="mt-0.5 text-xs text-white/55">{[x.city, x.job_type, x.category].filter(Boolean).join(" · ")}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
        <p className="mt-10 text-sm text-white/60">
          Shiko edhe:{" "}
          <Link href={`${back}/${citySlug}`} className="font-semibold text-[#f04b68] underline">
            {item.kind === "jobs" ? `Punë në ${item.city}` : `Shpallje në ${item.city}`}
          </Link>{" "}
          ·{" "}
          <Link href={`${back}/${catSlug}`} className="font-semibold text-[#f04b68] underline">
            {item.category}
          </Link>
        </p>
      </main>
      <Footer />
    </div>
  );
}
