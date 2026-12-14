/* Ballina e Tempulli Tech (stil The Verge): lajmi kryesor i madh + "Live" + Top + Telefonat + Shop + Servise */
import type { Metadata } from "next";
import DeviceCard from "../../components/DeviceCard";
import MarketWidget from "../../components/MarketWidget";
import TickerTape from "../../components/TickerTape";
import EventsStrip from "../../components/EventsStrip";
import TechFinder from "../../components/TechFinder";
import { TECH_SHOW } from "../../lib/techFlags";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import { SITE_URL, absoluteUrl, jsonLd } from "../../lib/site";
import { deviceName, featuredPhones, getDevices, getPartners, getProducts, TECH_TOPICS } from "../../lib/tech";
import TechProductCard from "../../components/TechProductCard";

export const metadata: Metadata = {
  title: { absolute: "Tempulli Tech – Lajme teknologjie, telefona dhe AI në shqip" },
  description: "Tempulli Tech: lajme teknologjie dhe AI në shqip, specifikat e telefonave, krahasime dhe udhëzues praktikë.",
  alternates: { canonical: "/teknologji" },
};
export const revalidate = 120;

type Post = { id: string; title: string; slug: string; image_url: string | null; lead: string | null; created_at: string };

const ago = (d: string) => {
  const m = Math.max(1, Math.round((Date.now() - new Date(d).getTime()) / 60000));
  return m < 60 ? `${m} min` : m < 1440 ? `${Math.round(m / 60)} orë` : `${Math.round(m / 1440)} ditë`;
};
const hhmm = (d: string) => new Date(d).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Europe/Belgrade" });

function Img({ src, alt, className = "" }: { src: string | null; alt: string; className?: string }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className={`h-full w-full object-cover ${className}`} />
  ) : (
    <div className="flex h-full w-full items-center justify-center bg-[#0f2a1b] text-3xl font-black text-[#3cff8f]">T</div>
  );
}

export default async function Page() {
  const [{ data }, devices, products, partners] = await Promise.all([
    supabase
      .from("posts")
      .select("id,title,slug,image_url,lead,created_at")
      .eq("status", "published")
      .in("category", ["Tech & Auto", "TEKNOLOGJI"])
      .order("created_at", { ascending: false })
      .limit(40),
    getDevices(500, "telefon").then(featuredPhones),
    getProducts(4),
    getPartners(),
  ]);
  const posts = (data as Post[] | null) || [];
  const [hero, ...rest] = posts;
  const top = rest.slice(0, 3);
  const live = posts.slice(0, 8);
  // Blloqet sipas temave (si Tom's Guide): AI, Telefona, Si ta bësh, Mashtrime – pa perseritje
  const used = new Set<string | number>();
  const pool = rest.slice(3);
  const topicBlocks = ["ai", "telefona", "si-ta-besh", "mashtrime"]
    .map((slug) => {
      const t = TECH_TOPICS.find((x) => x.slug === slug)!;
      const items = pool.filter((p) => !used.has(p.id) && t.words.some((w) => ` ${p.title} ${p.lead || ""} `.toLowerCase().includes(w))).slice(0, 5);
      if (items.length < 3) return null;
      items.forEach((p) => used.add(p.id));
      return { slug, name: t.name, items };
    })
    .filter(Boolean) as { slug: string; name: string; items: Post[] }[];
  const more = pool.filter((p) => !used.has(p.id)).slice(0, 6);

  const techPage = {
    "@type": "CollectionPage",
    "@id": `${SITE_URL}/teknologji#page`,
    url: absoluteUrl("/teknologji"),
    name: "Tempulli Tech – Lajme teknologjie, telefona dhe AI në shqip",
    inLanguage: "sq",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    publisher: { "@id": `${SITE_URL}/#organization` },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: posts.slice(0, 20).map((p, i) => ({ "@type": "ListItem", position: i + 1, url: absoluteUrl(`/${p.slug}`), name: p.title })),
    },
  };
  const techLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/teknologji#org`,
        name: "Tempulli Tech",
        alternateName: ["TEMPULLI Tech", "Tempulli Teknologji", "Tempulli Tech Kosova"],
        url: absoluteUrl("/teknologji"),
        logo: absoluteUrl("/teknologji/icon.svg"),
        description: "Seksioni i teknologjisë i Tempulli.info: lajme teknologjie, AI, telefona, kompjutera dhe vetura në shqip.",
        parentOrganization: { "@id": `${SITE_URL}/#organization` },
        sameAs: ["https://www.instagram.com/tempullitech/"],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Tempulli", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "Tempulli Tech", item: absoluteUrl("/teknologji") },
        ],
      },
      techPage,
    ],
  };

  return (
    <main className="mx-auto max-w-[1320px] px-4 pb-16 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(techLd)} />
      {/* Shiriti i cmimeve live (si TradingView) */}
      {TECH_SHOW.tregjet && (
        <div className="-mx-4 border-b border-white/5 sm:-mx-6">
          <TickerTape />
        </div>
      )}
      {!hero ? (
        <p className="tp-t-text py-20 text-center">Lajmet e para po vijnë së shpejti.</p>
      ) : (
        <>
          {/* HERO + TOP majtas, LIVE djathtas: kolonat mbushen njesoj */}
          <section className="grid gap-6 pt-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8 lg:pt-8">
            <div className="min-w-0">
              <Link href={`/${hero.slug}`} className="group block">
                <div className="relative aspect-[4/3] overflow-hidden rounded-3xl sm:aspect-[16/9]">
                  <Img src={hero.image_url} alt={hero.title} className="transition-transform duration-700 group-hover:scale-[1.03]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
                    <p className="tp-t-kicker">Kryesore · {ago(hero.created_at)} më parë</p>
                    <h1 className="tp-t-mega mt-2 text-[28px] sm:text-4xl lg:text-[46px]" style={{ color: "#fff" }}>{hero.title}</h1>
                  </div>
                </div>
              </Link>
              {top.length > 0 && (
                <div className="mt-6 grid gap-5 sm:grid-cols-3">
                  {top.map((p) => (
                    <Link key={p.id} href={`/${p.slug}`} className="group block">
                      <div className="aspect-[16/10] overflow-hidden rounded-2xl">
                        <Img src={p.image_url} alt={p.title} className="transition-transform duration-500 group-hover:scale-105" />
                      </div>
                      <p className="tp-t-kicker mt-3">{ago(p.created_at)} më parë</p>
                      <h2 className="tp-t-title mt-1 text-lg font-extrabold leading-snug">{p.title}</h2>
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <aside className="tp-t-live h-fit rounded-3xl p-5 lg:sticky lg:top-[130px]">
              <p className="flex items-center gap-2 text-sm font-black uppercase tracking-widest">
                <span className="tp-t-dot inline-block h-2.5 w-2.5 animate-pulse rounded-full" />
                <span className="tp-t-title">Live</span>
                <span className="tp-t-muted font-semibold normal-case tracking-normal">· lajmet e fundit</span>
              </p>
              <ol className="mt-3">
                {live.map((p) => (
                  <li key={p.id} className="tp-t-rule border-t py-3 first:border-t-0">
                    <Link href={`/${p.slug}`} className="grid grid-cols-[44px_minmax(0,1fr)] gap-2 hover:opacity-75">
                      <span className="tp-t-neon text-xs font-black tabular-nums">{hhmm(p.created_at)}</span>
                      <span className="tp-t-title text-[15px] font-bold leading-snug">{p.title}</span>
                    </Link>
                  </li>
                ))}
              </ol>
            </aside>
          </section>

          {/* GJEJ (si Product Finder): kerkim + butona te shpejte + kategori */}
          <div className="mt-12">
            <TechFinder />
          </div>
        </>
      )}

      {/* TEMAT */}
      <section className="tp-t-rule mt-12 flex flex-wrap gap-2 border-t pt-6">
        {TECH_TOPICS.map((t) => (
          <Link key={t.slug} href={`/teknologji/tema/${t.slug}`} className="tp-t-chip rounded-full px-4 py-2 text-sm font-extrabold">#{t.name}</Link>
        ))}
      </section>

      {/* TELEFONAT (si GSMArena) */}
      {devices.length > 0 && (
        <section className="mt-12">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="tp-t-mega tp-t-title text-4xl sm:text-5xl">Telefonat</h2>
            <div className="flex gap-2">
              <Link href="/teknologji/krahaso" className="tp-t-btn2 rounded-full px-4 py-2 text-sm font-bold">⇄ Krahaso</Link>
              <Link href="/teknologji/telefona" className="tp-t-btn rounded-full px-4 py-2 text-sm font-bold">Të gjithë →</Link>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {devices.map((d) => (
              <DeviceCard key={d.id} d={d} />
            ))}
          </div>
        </section>
      )}

      {/* Tregjet: kripto, valutat, aksionet e teknologjise */}
      {TECH_SHOW.tregjet && (
      <section id="tregjet" className="mt-12 scroll-mt-32">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="tp-t-mega tp-t-title text-4xl sm:text-5xl">Tregjet</h2>
          <p className="tp-t-muted text-sm">Kripto · Valutat · Aksionet e teknologjisë</p>
        </div>
        <div className="mt-5">
          <MarketWidget />
        </div>
      </section>
      )}

      {/* EVENTET: Tech para te tjerave */}
      {TECH_SHOW.evente && <EventsStrip tech className="mt-12" />}

      {/* SHOP */}
      {TECH_SHOW.shop && products.length > 0 && (
        <section className="mt-12">
          <div className="flex items-end justify-between gap-3">
            <h2 className="tp-t-mega tp-t-title text-4xl sm:text-5xl">Tech Shop</h2>
            <Link href="/teknologji/shop" className="tp-t-btn rounded-full px-4 py-2 text-sm font-bold">Hap Shopin →</Link>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {products.map((x) => <TechProductCard key={x.id} x={x} />)}
          </div>
        </section>
      )}

      {/* BLLOQET E TEMAVE: lajmi i madh + 4 te vogla */}
      {topicBlocks.map((b) => (
        <section key={b.slug} className="mt-14" aria-label={b.name}>
          <div className="flex items-end justify-between gap-3">
            <h2 className="tp-t-mega tp-t-title text-4xl sm:text-5xl">{b.name}</h2>
            <Link href={`/teknologji/tema/${b.slug}`} className="tp-t-btn2 rounded-full px-4 py-2 text-sm font-bold">Të gjitha →</Link>
          </div>
          <Link href={`/${b.items[0].slug}`} className="tp-t-card group mt-5 grid overflow-hidden rounded-3xl md:grid-cols-[1.15fr_1fr]">
            <div className="aspect-[16/10] overflow-hidden md:aspect-auto md:min-h-[300px]">
              <Img src={b.items[0].image_url} alt={b.items[0].title} className="transition-transform duration-500 group-hover:scale-[1.03]" />
            </div>
            <div className="flex flex-col justify-center p-6 sm:p-8">
              <p className="tp-t-kicker">{ago(b.items[0].created_at)} më parë</p>
              <h3 className="tp-t-title mt-2 text-2xl font-black leading-tight sm:text-3xl">{b.items[0].title}</h3>
              {b.items[0].lead && <p className="tp-t-text mt-3 line-clamp-3">{b.items[0].lead}</p>}
            </div>
          </Link>
          <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {b.items.slice(1, 5).map((p) => (
              <Link key={p.id} href={`/${p.slug}`} className="group block">
                <div className="aspect-[16/10] overflow-hidden rounded-2xl">
                  <Img src={p.image_url} alt="" className="transition-transform duration-500 group-hover:scale-[1.04]" />
                </div>
                <h3 className="tp-t-title mt-2.5 line-clamp-3 text-[15px] font-extrabold leading-snug group-hover:opacity-75">{p.title}</h3>
              </Link>
            ))}
          </div>
        </section>
      ))}

      {/* MË SHUMË: vetem 6 */}
      {more.length > 0 && (
        <section className="mt-14">
          <h2 className="tp-t-mega tp-t-title text-4xl sm:text-5xl">Më shumë</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((p) => (
              <Link key={p.id} href={`/${p.slug}`} className="group block">
                <div className="aspect-[16/10] overflow-hidden rounded-2xl">
                  <Img src={p.image_url} alt="" className="transition-transform duration-500 group-hover:scale-[1.04]" />
                </div>
                <p className="tp-t-kicker mt-2.5">{ago(p.created_at)} më parë</p>
                <h3 className="tp-t-title mt-1 line-clamp-3 text-[16px] font-extrabold leading-snug group-hover:opacity-75">{p.title}</h3>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* SERVISET */}
      {TECH_SHOW.servise && (
      <section className="tp-t-surface mt-14 grid gap-5 rounded-3xl p-6 sm:p-9 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <div>
          <p className="tp-t-kicker">Servise & dyqane</p>
          <h2 className="tp-t-mega tp-t-title mt-2 text-3xl sm:text-4xl">Ku ta rregulloj telefonin?</h2>
          <p className="tp-t-text mt-2 max-w-xl">
            {partners.length ? `${partners.length} servise dhe dyqane teknologjie të verifikuara` : "Serviset dhe mobile shop-et e verifikuara"} në Prishtinë, Kosovë dhe Luginë, me adresë, orar dhe WhatsApp.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/teknologji/partneret" className="tp-t-btn rounded-full px-5 py-3 font-bold">Shiko serviset →</Link>
          <Link href="/teknologji/partneret/regjistrohu" className="tp-t-btn2 rounded-full px-5 py-3 font-bold">Ke biznes? Bëhu partner</Link>
        </div>
      </section>
      )}
    </main>
  );
}
