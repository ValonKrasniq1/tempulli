import ArticleBackNav from "../../../components/ArticleBackNav";
import MobileArticle from "../../../components/MobileArticle";
import type { Metadata } from "next";
import EditorialNav from "../../../components/EditorialNav";
import Footer from "../../../components/Footer";
import FollowLinks from "../../../components/FollowLinks";
import NotifyBox from "../../../components/NotifyBox";
import { supabase } from "../../../lib/supabase";
import { cache } from "react";
import { SITE_URL, SITE_NAME, SITE_LOGO, SITE_OG_IMAGE, absoluteUrl, plainText, jsonLd } from "../../../lib/site";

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
  return data as any;
});

function createDescription(post: any) {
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

  const description = createDescription(post);
  const image = post.image_url || SITE_OG_IMAGE;
  const path = `/article/${post.slug}`;
  const modified = post.updated_at || post.created_at;

  return {
    title: post.title,
    description,
    alternates: { canonical: path },
    openGraph: {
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

function articleSchema(post: any) {
  const url = absoluteUrl(`/article/${post.slug}`);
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
        datePublished: post.created_at,
        dateModified: modified,
        articleSection: section,
        inLanguage: "sq",
        isAccessibleForFree: true,
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        url,
        author: post.author_name
          ? { "@type": "Person", name: post.author_name, url: absoluteUrl("/rreth-nesh") }
          : { "@type": "Organization", name: "Redaksia Tempulli", url: absoluteUrl("/rreth-nesh") },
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
          { "@type": "ListItem", position: 2, name: section, item: absoluteUrl("/lajmet") },
          { "@type": "ListItem", position: 3, name: post.title, item: url },
        ],
      },
    ],
  };
}

export default async function ArticleSlugPage({ params }: Props) {
  const { slug } = await params;

  const post = await getPost(slug);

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
            content: post.content ?? null,
            created_at: post.created_at ?? null,
            author_name: post.author_name ?? null,
            is_sponsored: !!post.is_sponsored,
            sponsor_name: post.sponsor_name ?? null,
          }}
        />
      )}

      <div className={post ? "hidden lg:block" : ""}>
        <main className="min-h-screen bg-[#0B0D0F] text-white">
          <EditorialNav />

          <section className="mx-auto max-w-5xl px-5 py-10 lg:px-8 lg:py-14">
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
                    {post.category || "LAJME"}
                  </span>

                  {post.subcategory && (
                    <span className="text-sm text-[#A6ABB3]">
                      {post.subcategory}
                    </span>
                  )}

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
            <h1 className="mb-8 max-w-4xl text-4xl font-extrabold leading-[1.13] tracking-tight text-white lg:text-[48px]">
                  {post.title}
                </h1>

                {post.image_url ? (
                  <figure className="mb-9 overflow-hidden rounded-xl bg-[#151515]">
                    <img
                      src={post.image_url}
                      alt={post.title}
                      className="max-h-[560px] w-full object-contain"
                    />
                  </figure>
                ) : null}

                <div className="mx-auto max-w-3xl">
                  {post.lead && (
                    <p className="mb-8 border-l-4 border-[#D41C3D] pl-5 text-xl font-semibold leading-relaxed text-white lg:text-2xl">
                      {post.lead}
                    </p>
                  )}

                  <div className="mb-12 h-px bg-white/10" />

                  <div className="whitespace-pre-line break-words text-[18px] leading-[1.9] text-[#D8DADD]">
                    {post.content}
                  </div>

                  <NotifyBox className="mt-12" />

                  <div className="mt-6">
                    <FollowLinks title="Ndiq Tempullin për lajmet e fundit" />
                  </div>

                  <div className="mt-10 border-t border-white/10 pt-7">
                    <a
                      href="/"
                      className="inline-flex items-center gap-2 rounded-lg bg-[#151515] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#D41C3D]"
                    >
                      ← Kthehu te ballina
                    </a>
                  </div>
                </div>
              </article>
            )}
          </section>

          <Footer />
        </main>
      </div>
    </>
  );
}