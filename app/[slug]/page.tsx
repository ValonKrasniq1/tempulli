import ArticleBackNav from "../../components/ArticleBackNav";
import Link from "next/link";
import MobileArticle from "../../components/MobileArticle";
import ListingsStrip from "../../components/ListingsStrip";
import TechMoreBox from "../../components/TechMoreBox";
import ReadNext from "../../components/ReadNext";
import ShareBar from "../../components/ShareBar";
import SaveButton from "../../components/SaveButton";
import NextUpBar from "../../components/NextUpBar";
import { getReadNext, type ReadItem } from "../../lib/readNext";
import type { Metadata } from "next";
import EditorialNav from "../../components/EditorialNav";
import Footer from "../../components/Footer";
import FollowLinks from "../../components/FollowLinks";
import NotifyBox from "../../components/NotifyBox";
import AdSlot from "../../components/AdSlot";
import FollowCircles from "../../components/FollowCircles";
import ReadingTools from "../../components/ReadingTools";
import KeyPoints from "../../components/KeyPoints";
import { readingMinutes } from "../../lib/reading";
import ArticleBody from "../../components/ArticleBody";
import { supabase } from "../../lib/supabase";
import { cache } from "react";
import { rubrikaPath, rubrikaLabel, RUBRIKA_NAMES } from "../../lib/rubrikat";
import { findArticleSlug } from "../../lib/findArticle";
import { notFound, permanentRedirect } from "next/navigation";
import { resolveUnknownPath } from "../../lib/resolvePath";
import { SITE_URL, SITE_NAME, SITE_LOGO, SITE_OG_IMAGE, absoluteUrl, plainText, jsonLd } from "../../lib/site";

/* Rreshti i lajmit nga Supabase (shume fusha opsionale) */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type PostRow = any;

type Props = {
  params: Promise<{
    slug: string;
  }>;
};

export const revalidate = 300;

const getPost = cache(async (slug: string) => {
  const { data } = await supabase
    .from("posts")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data as PostRow;
});

function createDescription(post: PostRow) {
  return plainText(post.lead || post.content || "Lexo lajmin e plotë në Tempulli.", 160);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) {
    return {
      title: "Lajmi nuk u gjet",
      description: "Lajmi nuk u gjet në portalin Tempulli.",
      robots: { index: false, follow: true },
    };
  }

  const description = post.seo_description?.trim() || createDescription(post);
  // Titulli SEO i krijuar automatikisht ishte titulli i prere ("... Shtëpinë e Shëndetit në"):
  // kur eshte vetem fillimi i titullit, perdoret titulli i plote (Google e shkurton vete nese duhet)
  const rawSeo = post.seo_title?.trim() || "";
  const seoTitle = rawSeo && !post.title.startsWith(rawSeo) ? rawSeo : post.title;
  const image = post.image_url || SITE_OG_IMAGE;
  const path = `/${post.slug}`;
  const modified = post.updated_at || post.created_at;

  return {
    title: seoTitle,
    description,
    keywords: Array.isArray(post.tags) && post.tags.length ? post.tags : undefined,
    alternates: { canonical: path },
    openGraph: {
      // Facebook, WhatsApp, Viber: gjithmone titulli i plote i lajmit
      title: post.title,
      description,
      url: path,
      siteName: SITE_NAME,
      locale: "sq_AL",
      type: "article",
      publishedTime: post.created_at || undefined,
      modifiedTime: modified || undefined,
      section: post.category || undefined,
      images: [{ url: image, width: 1200, height: 630, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description,
      images: [image],
    },
  };
}

function articleSchema(post: PostRow) {
  const url = absoluteUrl(`/${post.slug}`);
  const modified = post.updated_at || post.created_at;
  const section = post.category || "Lajme";
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "NewsArticle",
        "@id": `${url}#article`,
        headline: String(post.title || "").slice(0, 110),
        description: createDescription(post),
        image: post.image_url ? [post.image_url] : [SITE_OG_IMAGE],
        thumbnailUrl: post.image_url || SITE_OG_IMAGE,
        ...(Array.isArray(post.tags) && post.tags.length ? { keywords: post.tags.join(", ") } : {}),
        wordCount: plainText(post.content, 1e9).split(/\s+/).filter(Boolean).length,
        // AEO: pjeset qe asistentet zanore/AI i lexojne si pergjigje
        speakable: { "@type": "SpeakableSpecification", cssSelector: ["h1", "[data-speakable]"] },
        datePublished: post.created_at,
        dateModified: modified,
        articleSection: section,
        inLanguage: "sq",
        isAccessibleForFree: true,
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        url,
        author: post.author_name
          ? { "@type": "Person", name: post.author_name, url: absoluteUrl("/rreth-nesh"), worksFor: { "@id": `${SITE_URL}/#organization` } }
          : { "@type": "Organization", name: "Redaksia Tempulli", url: absoluteUrl("/rreth-nesh"), parentOrganization: { "@id": `${SITE_URL}/#organization` } },
        isPartOf: { "@id": `${SITE_URL}/#website` },
        publisher: {
          "@type": "NewsMediaOrganization",
          "@id": `${SITE_URL}/#organization`,
          name: SITE_NAME,
          logo: { "@type": "ImageObject", url: SITE_LOGO, width: 512, height: 512 },
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Ballina", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: section, item: absoluteUrl(rubrikaPath(post.category) || "/lajmet") },
          { "@type": "ListItem", position: 3, name: post.title, item: url },
        ],
      },
    ],
  };
}

/* Kur lajmi s'gjendet me kete adrese: gjej lajmin e ngjashem (titull i ndryshuar, link i vjeter) */
async function findMoved(slug: string): Promise<string | null> {
  return findArticleSlug(slug, slug);
}

export default async function ArticleSlugPage({ params }: Props) {
  const { slug } = await params;

  const post = await getPost(slug);
  if (!post) {
    const moved = await findMoved(slug);
    if (moved) permanentRedirect(`/${moved}`);
    // adresat e vjetra/te gabuara me nje pjese (p.sh. /feed, /Kufiri, /teknologij)
    await resolveUnknownPath([slug]);
    notFound();
  }

  let related: ReadItem[] = [];
  let popular: ReadItem[] = [];
  if (post) ({ related, popular } = await getReadNext({ id: post.id, slug: post.slug, category: post.category ?? null }));
  const accent = /tech|teknolog/i.test(post?.category || "") ? "#288B5F" : "#D41C3D";
  // Karta ne mes = lajmi i 2-te i rubrikes (i 1-ri del si "Lajmi tjeter")
  const inlineItem = related[1] ?? popular[0] ?? null;
  const nextItem = related[0] ?? popular[0] ?? null;

  return (
    <>
      {post && <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(articleSchema(post))} />}
      {post && (
        <MobileArticle
          article={{
            id: post.id,
            title: post.title,
            slug: post.slug,
            category: post.category ?? null,
            subcategory: post.subcategory ?? null,
            image_url: post.image_url ?? null,
            lead: post.lead ?? null,
            key_points: post.key_points ?? null,
            content: post.content ?? null,
            created_at: post.created_at ?? null,
            author_name: post.author_name ?? null,
            is_sponsored: !!post.is_sponsored,
            sponsor_name: post.sponsor_name ?? null,
            source_name: post.source_name ?? null,
            source_url: post.source_url ?? null,
            image_caption: post.image_caption ?? null,
            tags: Array.isArray(post.tags) ? post.tags : [],
          }}
          related={related}
          popular={popular}
        />
      )}

      <div className={post ? "hidden lg:block" : ""}>
        <main className="min-h-screen bg-[#0B0D0F] text-white">
          <EditorialNav />

          <section className="mx-auto max-w-[1240px] px-5 py-10 lg:px-8 lg:py-14">
            {!post ? (
              <div className="py-24 text-center">
                <ArticleBackNav category={post?.category} subcategory={post?.subcategory} />
            <h1 className="text-3xl font-bold">
                  Lajmi nuk u gjet.
                </h1>
              </div>
            ) : (
              <article>
                <div className="mb-5 flex flex-wrap items-center gap-3">
                  <span className="rounded bg-[#D41C3D] px-3 py-1 text-xs font-bold uppercase text-white">
                    {rubrikaLabel(post.category) || "LAJME"}
                  </span>

                  {/* Rubrikat shtese te lajmit (p.sh. edhe Sport, edhe Lugina) */}
                  {String(post.subcategory || "")
                    .split(",")
                    .map((x: string) => x.trim())
                    .filter((x: string) => x && x !== post.category && RUBRIKA_NAMES.includes(x))
                    .map((x: string) => (
                      <Link key={x} href={rubrikaPath(x)} className="rounded border border-white/15 px-2.5 py-0.5 text-xs font-bold uppercase text-[#c7ccd4] hover:border-[#D41C3D] hover:text-white">
                        {rubrikaLabel(x)}
                      </Link>
                    ))}

                  {post.is_sponsored && (
                    <span className="rounded px-2.5 py-1 text-xs font-extrabold uppercase tracking-wide" style={{ background: "#F59E0B", color: "#111" }}>
                      Sponsorizuar{post.sponsor_name ? ` · ${post.sponsor_name}` : ""}
                    </span>
                  )}

                  <span className="text-sm font-semibold text-white">
                    Nga {post.author_name || (post.is_sponsored ? post.sponsor_name || "Partner" : "Redaksia Tempulli")}
                  </span>

                  {post.created_at && (
                    <time dateTime={post.created_at} className="text-sm text-[#A6ABB3]">
                      {new Intl.DateTimeFormat("sq-AL", { day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Belgrade" }).format(new Date(post.created_at))}
                    </time>
                  )}
                </div>

                <ArticleBackNav category={post?.category} subcategory={post?.subcategory} />
            {/* Titulli kryesor (h1) eshte te versioni i celularit; ketu titulli vizual pa h1 te dyte (1 h1 per faqe) */}
            <div role="heading" aria-level={1} data-speakable className="mb-8 max-w-4xl text-4xl font-extrabold leading-[1.13] tracking-tight text-white lg:text-[48px]">
                  {post.title}
                </div>

                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                  <ReadingTools slug={post.slug} minutes={readingMinutes(post.content)} accent={accent} />
                  <ShareBar url={absoluteUrl(`/${post.slug}`)} title={post.title} accent={accent} />
                  <SaveButton id={post.id} accent={accent} />
                </div>

                <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_300px]">
                <div className="min-w-0">
                {post.image_url ? (
                  <figure className="mb-9 overflow-hidden rounded-xl bg-[#151515]">
                    <img
                      src={post.image_url}
                      alt={post.title}
                      className="max-h-[560px] w-full object-contain"
                    />
                    {post.image_caption && (
                      <figcaption className="px-4 py-2.5 text-sm text-white/50">{post.image_caption}</figcaption>
                    )}
                  </figure>
                ) : null}

                <div className="mx-auto max-w-[700px]">
                  {post.lead && (
                    <p data-speakable className="mb-8 border-l-4 border-[#D41C3D] pl-5 text-xl font-semibold leading-relaxed text-white lg:text-2xl">
                      {post.lead}
                    </p>
                  )}

                  <KeyPoints text={post.key_points} accent={accent} className="mb-10 text-[17px] text-white" />

                  <div className="mb-12 h-px bg-white/10" />

                  <ArticleBody text={post.content} inlineRead={inlineItem} accent={accent} className="tp-art-d break-words text-[#D8DADD]" />

                  {Array.isArray(post.tags) && post.tags.length > 0 && (
                    <div className="mt-8 flex flex-wrap gap-2">
                      {post.tags.map((t: string) => (
                        <a key={t} href={`/search?q=${encodeURIComponent(t)}`} className="rounded-full border border-white/15 px-3 py-1.5 text-sm font-semibold text-white/70 hover:border-[#D41C3D] hover:text-white">
                          #{t}
                        </a>
                      ))}
                    </div>
                  )}

                  {post.source_name && (
                    <p className="mt-8 border-l-2 border-[#D41C3D] pl-4 text-sm text-white/60">
                      Burimi:{" "}
                      {post.source_url ? (
                        <a href={post.source_url} target="_blank" rel="noopener noreferrer nofollow" className="font-semibold text-white/80 underline-offset-2 hover:underline">
                          {post.source_name}
                        </a>
                      ) : (
                        <span className="font-semibold text-white/80">{post.source_name}</span>
                      )}
                    </p>
                  )}

                  <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                    <p className="mb-3 text-lg font-extrabold text-white">Të pëlqeu lajmi? Shpërndaje me miqtë</p>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <ShareBar url={absoluteUrl(`/${post.slug}`)} title={post.title} accent={accent} label={false} />
                      <SaveButton id={post.id} accent={accent} />
                    </div>
                  </div>

                  <ReadNext className="mt-12" related={related.filter((r) => r.slug !== inlineItem?.slug)} popular={popular} accent={accent} />

                  <NotifyBox className="mt-12" />

                  {/tech|teknolog/i.test(post.category || "") && <TechMoreBox className="mt-10" />}

                  <ListingsStrip className="mt-10" limit={4} region={post.category === "Lugina e Preshevës" ? "lugina" : "all"} />

                  <div className="mt-6">
                    <FollowLinks title="Ndiq Tempullin për lajmet e fundit" />
                  </div>

                  <div className="mt-10 border-t border-white/10 pt-7">
                    <Link
                      href="/"
                      className="inline-flex items-center gap-2 rounded-lg bg-[#151515] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#D41C3D]"
                    >
                      ← Kthehu te ballina
                    </Link>
                  </div>
                </div>
                </div>
                {/* Kolona anash: reklama 300x250, me te lexuarat, Instagram – ngjitet ndersa lexon */}
                <aside className="hidden lg:block" aria-label="Anash">
                  <div className="sticky top-28 grid gap-6">
                    <div className="empty:hidden">
                      <AdSlot position="sidebar" height="250px" />
                    </div>
                    {popular.length > 0 && (
                      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                        <p className="text-lg font-extrabold text-white">Më të lexuarat</p>
                        <ol className="mt-2">
                          {popular.slice(0, 5).map((r, i) => (
                            <li key={r.slug} className="border-t border-white/10 first:border-t-0">
                              <Link href={`/${r.slug}`} className="group flex gap-3 py-3">
                                <span className="w-6 shrink-0 text-2xl font-black leading-none" style={{ color: accent }}>{i + 1}</span>
                                <span className="line-clamp-3 text-[14px] font-bold leading-snug text-white group-hover:text-[#ff647e]">{r.title}</span>
                              </Link>
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}
                    <FollowCircles />
                  </div>
                </aside>
                </div>
              </article>
            )}
          </section>

          <Footer />
          {post && <NextUpBar item={nextItem} accent={accent} />}
        </main>
      </div>
    </>
  );
}