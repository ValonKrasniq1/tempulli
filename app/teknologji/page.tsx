/* Ballina e Tempulli Tech (stil The Verge): lajmi kryesor i madh + "Live" + Top + Telefonat + Shop + Servise */
import type { Metadata } from "next";
import DeviceCard from "../../components/DeviceCard";
import MarketWidget from "../../components/MarketWidget";
import TickerTape from "../../components/TickerTape";
import EventsStrip from "../../components/EventsStrip";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import { SITE_URL, absoluteUrl, jsonLd } from "../../lib/site";
import { deviceName, featuredPhones, getDevices, getPartners, getProducts, TECH_TOPICS } from "../../lib/tech";
import TechProductCard from "../../components/TechProductCard";

export const metadata: Metadata = {
  title: { absolute: "Tempulli Tech – Lajme teknologjie, telefona dhe AI në shqip" },
  description: "TEMPULLI Tech: lajme teknologjie, AI, telefona, vetura dhe lojëra në shqip. Specifikat e telefonave, krahasime, Tech Shop dhe servise në Prishtinë.",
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
  const more = rest.slice(3);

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
      <div className="-mx-4 border-b border-white/5 sm:-mx-6">
        <TickerTape />
      </div>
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

          {/* MJETET E TECH: lista e paster (celular: rreshta; desktop: 3 kolona) */}
          <section aria-label="Mjetet e Tempulli Tech" className="mt-12">
            <h2 className="tp-t-mega tp-t-title text-4xl sm:text-5xl">Mjetet</h2>
            <div className="mt-4 grid border-t sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-3" style={{ borderColor: "rgba(127,127,127,.18)" }}>
              {[
                ["/teknologji/telefona#gjej", "Gjej telefonin", "Sipas çmimit dhe baterisë", "M7 2.5h10a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 20V4A1.5 1.5 0 0 1 7 2.5zM10.5 18.5h3"],
                ["/teknologji/krahaso", "Krahaso", "2–3 pajisje krah për krah", "M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"],
                ["/teknologji/kompjutera#pc-builder", "Ndërto PC-në", "Shtëpiza interaktive", "M4 4.5h16v11H4zM9 19.5h6M12 15.5v4"],
                ["#tregjet", "Tregjet", "Kripto, valutat, aksionet", "M3 17l5-5 4 4 8-9M15 7h5v5"],
                ["/evente?kategoria=tech", "Evente", "Tech në Kosovë", "M4 5.5h16v15H4zM4 10h16M8.5 3v4M15.5 3v4"],
                ["/teknologji/shop", "Tech Shop", "Porosit në WhatsApp", "M4 9.5V19a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19V9.5M3 9.5 4.6 4.6A1.5 1.5 0 0 1 6 3.5h12a1.5 1.5 0 0 1 1.4 1.1L21 9.5"],
              ].map(([href, t, sub, d]) => (
                <Link key={href} href={href} className="group flex items-center gap-4 border-b py-4" style={{ borderColor: "rgba(127,127,127,.18)" }}>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-[#22c55e]" style={{ background: "rgba(34,197,94,.12)" }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="tp-t-title block text-[17px] font-extrabold">{t}</span>
                    <span className="tp-t-muted block text-sm">{sub}</span>
                  </span>
                  <span className="tp-t-muted text-xl transition-transform group-hover:translate-x-1" aria-hidden="true">›</span>
                </Link>
              ))}
            </div>
          </section>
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
      <section id="tregjet" className="mt-12 scroll-mt-32">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="tp-t-mega tp-t-title text-4xl sm:text-5xl">Tregjet</h2>
          <p className="tp-t-muted text-sm">Kripto · Valutat · Aksionet e teknologjisë</p>
        </div>
        <div className="mt-5">
          <MarketWidget />
        </div>
      </section>

      {/* EVENTET: Tech para te tjerave */}
      <EventsStrip tech className="mt-12" />

      {/* SHOP */}
      {products.length > 0 && (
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

      {/* MË SHUMË LAJME */}
      {more.length > 0 && (
        <section className="mt-12">
          <h2 className="tp-t-mega tp-t-title text-4xl sm:text-5xl">Më shumë</h2>
          <div className="mt-5 grid gap-x-8 lg:grid-cols-2">
            {more.map((p) => (
              <Link key={p.id} href={`/${p.slug}`} className="tp-t-rule group grid grid-cols-[minmax(0,1fr)_120px] gap-4 border-t py-4 sm:grid-cols-[minmax(0,1fr)_160px]">
                <div className="min-w-0">
                  <p className="tp-t-kicker">{ago(p.created_at)} më parë</p>
                  <h3 className="tp-t-title mt-1 text-lg font-extrabold leading-snug group-hover:opacity-75">{p.title}</h3>
                </div>
                <div className="aspect-[4/3] overflow-hidden rounded-xl">
                  <Img src={p.image_url} alt="" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* SERVISET */}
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
    </main>
  );
}
