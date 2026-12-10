/* Temat e Tempulli Sport: /sport/tema/futboll, /kombetarja, /superliga, /lugina ... */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SportList from "../../../../components/SportList";
import { absoluteUrl, jsonLd } from "../../../../lib/site";
import { SPORT_TOPICS, getTopicPosts, sportTopic } from "../../../../lib/sport";

export const revalidate = 300;
type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return SPORT_TOPICS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const t = sportTopic(slug);
  if (!t) return { title: "Tema nuk u gjet", robots: { index: false } };
  const posts = await getTopicPosts(slug);
  return {
    title: `${t.name} – Lajme në shqip`,
    description: t.desc,
    alternates: { canonical: `/sport/tema/${t.slug}` },
    robots: posts.length ? undefined : { index: false },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const t = sportTopic(slug);
  if (!t) notFound();
  const posts = await getTopicPosts(slug);
  const ld = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Tempulli", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "Tempulli Sport", item: absoluteUrl("/sport") },
      { "@type": "ListItem", position: 3, name: t.name, item: absoluteUrl(`/sport/tema/${t.slug}`) },
    ],
  };

  return (
    <main className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      <h1 className="tp-t-title text-3xl font-black sm:text-4xl"><span className="tp-t-accent">#</span>{t.name}</h1>
      <p className="tp-t-text mt-2 max-w-2xl">{t.desc}</p>
      <nav aria-label="Temat" className="mt-5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        {SPORT_TOPICS.filter((x) => x.slug !== t.slug).map((x) => (
          <Link key={x.slug} href={`/sport/tema/${x.slug}`} className="tp-t-chip shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-bold">{x.name}</Link>
        ))}
      </nav>
      <div className="mt-7">
        {posts.length === 0 ? (
          <p className="tp-t-text">S&apos;ka ende lajme për këtë temë. <Link href="/sport" className="tp-t-accent font-bold">Shiko të gjitha lajmet sportive →</Link></p>
        ) : (
          <SportList posts={posts} />
        )}
      </div>
    </main>
  );
}
