/* Ballina e Tempulli Sport: lajmi kryesor + Live + temat + rezultatet/tabelat + me shume lajme */
import type { Metadata } from "next";
import Link from "next/link";
import SportScores from "../../components/SportScores";
import { SportImg as Img } from "../../components/SportList";
import { SITE_URL, absoluteUrl, jsonLd } from "../../lib/site";
import { SPORT_TOPICS, ago, getSportPosts, hhmm } from "../../lib/sport";

export const metadata: Metadata = {
  title: { absolute: "Tempulli Sport – Lajme sportive, rezultate dhe tabela në shqip" },
  description: "Tempulli Sport: lajmet e futbollit, Kombëtarja e Kosovës dhe e Shqipërisë, Superliga, Champions League, shqiptarët në botë, rezultatet live dhe tabelat e ligave.",
  alternates: { canonical: "/sport" },
};
export const revalidate = 60;

export default async function Page() {
  const posts = await getSportPosts(40);
  const [hero, ...rest] = posts;
  const top = rest.slice(0, 3);
  const live = posts.slice(0, 8);
  const more = rest.slice(3, 23);

  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/sport#org`,
        name: "Tempulli Sport",
        alternateName: ["TEMPULLI Sport", "Tempulli Sporti"],
        url: absoluteUrl("/sport"),
        description: "Seksioni i sportit i Tempulli.info: lajme sportive, rezultate dhe tabela në shqip.",
        parentOrganization: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Tempulli", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "Tempulli Sport", item: absoluteUrl("/sport") },
        ],
      },
      {
        "@type": "CollectionPage",
        "@id": `${SITE_URL}/sport#page`,
        url: absoluteUrl("/sport"),
        name: "Tempulli Sport – Lajme sportive, rezultate dhe tabela në shqip",
        inLanguage: "sq",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        publisher: { "@id": `${SITE_URL}/#organization` },
        mainEntity: { "@type": "ItemList", itemListElement: posts.slice(0, 20).map((p, i) => ({ "@type": "ListItem", position: i + 1, url: absoluteUrl(`/${p.slug}`), name: p.title })) },
      },
    ],
  };

  return (
    <main className="mx-auto max-w-[1320px] px-4 pb-16 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      {!hero ? (
        <p className="tp-t-text py-20 text-center">Lajmet e para sportive po vijnë së shpejti.</p>
      ) : (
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
      )}

      {/* TEMAT */}
      <nav aria-label="Temat e sportit" className="mt-10 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        {SPORT_TOPICS.map((t) => (
          <Link key={t.slug} href={`/sport/tema/${t.slug}`} className="tp-t-chip shrink-0 rounded-full px-4 py-2 text-sm font-bold">{t.name}</Link>
        ))}
      </nav>

      <div className="mt-12">
        <SportScores />
      </div>

      {more.length > 0 && (
        <section className="mt-12">
          <div className="flex items-end justify-between gap-4">
            <h2 className="tp-t-mega tp-t-title text-4xl sm:text-5xl">Më shumë</h2>
            <Link href="/sport/lajmet" className="tp-t-accent shrink-0 font-bold">Të gjitha →</Link>
          </div>
          <div className="mt-5 grid gap-x-8 lg:grid-cols-2">
            {more.map((p) => (
              <Link key={p.id} href={`/${p.slug}`} className="tp-t-rule group grid grid-cols-[minmax(0,1fr)_120px] gap-4 border-t py-4 sm:grid-cols-[minmax(0,1fr)_160px]">
                <div className="min-w-0">
                  <p className="tp-t-kicker">{ago(p.created_at)} më parë</p>
                  <h3 className="tp-t-title mt-1 text-lg font-extrabold leading-snug group-hover:opacity-75">{p.title}</h3>
                </div>
                <div className="aspect-[4/3] overflow-hidden rounded-xl"><Img src={p.image_url} alt="" /></div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
