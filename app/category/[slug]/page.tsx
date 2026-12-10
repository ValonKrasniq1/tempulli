import type { Metadata } from "next";
import EditorialNav from "../../../components/EditorialNav";
import Footer from "../../../components/Footer";
import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "../../../lib/supabase";
import { RUBRIKAT, rubrikaFilter } from "../../../lib/rubrikat";
import { SITE_URL, absoluteUrl, jsonLd } from "../../../lib/site";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ page?: string }>;
};

type Post = {
  id: number;
  title: string;
  slug: string;
  category: string | null;
  subcategory: string | null;
  image_url: string | null;
  created_at: string | null;
};

const PAGE_SIZE = 12;

const categoryConfig: Record<string, { title: string; filters: string[]; path: string }> = Object.fromEntries(
  RUBRIKAT.map((r) => [r.slug, { title: r.name, filters: rubrikaFilter(r).split(","), path: r.path }])
);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const config = categoryConfig[slug];
  const name = config ? config.title : slug.replaceAll("-", " ");
  return {
    title: `Lajme ${name} – të fundit sot`,
    description: `Lajmet më të fundit për ${name}: zhvillimet e sotme, analiza dhe informacione të verifikuara në shqip nga redaksia e Tempulli.info, të përditësuara gjatë gjithë ditës.`,
    alternates: { canonical: config?.path || `/category/${slug}` },
    // Kategorite qe s'jane rubrika zyrtare (adresa te gabuara/te vjetra) nuk indeksohen
    ...(config ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: Props) {
  const { slug } = await params;
  const query = searchParams ? await searchParams : {};

  const rawPage = Number(query.page || "1");
  const requestedPage =
    Number.isSafeInteger(rawPage) && rawPage > 0
      ? rawPage
      : 1;

  const config = categoryConfig[slug];
  const title = config?.title ||
    slug.replaceAll("-", " ").toUpperCase();

  const basePath = config?.path || `/category/${slug}`;

  let posts: Post[] = [];
  let total = 0;
  let hasError = false;

  const baseQuery = supabase
    .from("posts")
    .select(
      "id,title,slug,category,subcategory,image_url,created_at",
      { count: "exact" }
    )
    .eq("status", "published");

  const filteredQuery = config
    ? baseQuery.or(config.filters.join(","))
    : baseQuery.ilike("category", slug.replaceAll("-", " "));

  const countResult = await supabase
    .from("posts")
    .select("id", { count: "exact", head: true })
    .eq("status", "published")
    .or(config?.filters.join(",") || "category.eq.__none__");

  if (config) {
    hasError = Boolean(countResult.error);
    total = countResult.count || 0;
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(requestedPage, totalPages);

  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const result = await filteredQuery
    .order("created_at", { ascending: false })
    .range(from, to);

  if (result.error) {
    hasError = true;
  } else {
    posts = (result.data || []) as Post[];
    total = result.count || 0;
  }

  // Adresa e panjohur pa asnje lajm (p.sh. /category/botaBota) = 404, jo faqe bosh
  if (!config && !hasError && posts.length === 0) notFound();

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  // Rubrika bosh: mos e le faqen bosh, trego lajmet e fundit
  let fallback: Post[] = [];
  if (!hasError && posts.length === 0) {
    const { data: f } = await supabase
      .from("posts")
      .select("id,title,slug,category,subcategory,image_url,created_at")
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(6);
    fallback = (f || []) as Post[];
  }

  const pageHref = (p: number) =>
    p === 1 ? basePath : `${basePath}?page=${p}`;

  // Schema: faqe koleksioni + lista e lajmeve + rruga (breadcrumb)
  const listLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${absoluteUrl(basePath)}#page`,
        url: absoluteUrl(basePath),
        name: `Lajme ${title}`,
        inLanguage: "sq",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: title,
        mainEntity: {
          "@type": "ItemList",
          itemListElement: posts.slice(0, 20).map((p, i) => ({ "@type": "ListItem", position: i + 1, url: absoluteUrl(`/${p.slug}`), name: p.title })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Ballina", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: title, item: absoluteUrl(basePath) },
        ],
      },
    ],
  };

  return (
    <main className="min-h-screen bg-[#0B0D0F] text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(listLd)} />
      <EditorialNav />

      <section className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6">
        <h1 className="mb-8 border-b border-white/20 pb-5 text-4xl font-black sm:text-5xl">
          {title}
        </h1>

        {hasError ? (
          <p className="py-12 text-red-400">
            Gabim gjatë ngarkimit të lajmeve.
          </p>
        ) : posts.length === 0 ? (
          slug === "diaspora" ? (
            <div className="grid gap-6 py-2 lg:grid-cols-2">
              <Link href="/kufiri" className="tp-dia-card group block rounded-2xl border border-[#D41C3D]/40 bg-[#D41C3D]/10 p-7">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#f04b68]">● Live</p>
                <h2 className="tp-dia-title mt-2 text-3xl font-black group-hover:text-[#ff647e]">Kufiri sot</h2>
                <p className="tp-dia-text mt-3 text-white/70">
                  Pritjet në pikat kufitare të Kosovës, live nga MPB, dhe korridoret nga Gjermania, Austria, Zvicra e Greqia deri në Kosovë.
                </p>
                <span className="mt-5 inline-block rounded-xl bg-[#D41C3D] px-5 py-3 text-sm font-bold text-white">Shiko pritjet tani →</span>
              </Link>
              <div className="tp-dia-box rounded-2xl border border-white/10 p-7">
                <h2 className="tp-dia-title text-2xl font-black">Lajmet e Diasporës</h2>
                <p className="tp-dia-text mt-3 text-white/60">
                  Këtu do të gjeni lajme për mërgimtarët: udhëtimet, kufirin, vizat, dokumentet dhe ngjarjet e bashkatdhetarëve në Evropë dhe më gjerë.
                </p>
                <p className="tp-dia-text mt-3 text-white/60">Lajmet e para po vijnë së shpejti.</p>
              </div>
            </div>
          ) : (
          <div>
            <p className="pb-8 pt-2 text-white/60">
              Lajmet e para në këtë rubrikë vijnë së shpejti. Ndërkohë, lexo lajmet e fundit:
            </p>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {fallback.map((post) => (
                <Link href={`/${post.slug}`} key={post.id} className="group block">
                  <div className="aspect-[16/10] overflow-hidden rounded-lg bg-[#17284b]">
                    {post.image_url && (
                      <img src={post.image_url} alt={post.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                    )}
                  </div>
                  <p className="mb-2 mt-4 text-xs font-bold uppercase tracking-wider text-[#D41C3D]">{post.category}</p>
                  <h2 className="text-xl font-bold leading-snug group-hover:text-[#ff647e]">{post.title}</h2>
                </Link>
              ))}
            </div>
          </div>
          )
        ) : (
          <>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => {
                // Pa ?from=… : nje adrese e vetme per cdo lajm (Google s'sheh dublikata)
                const articleHref = `/${post.slug}`;

                return (
                  <Link
                    href={articleHref}
                    key={post.id}
                    className="group block"
                  >
                    <article>
                      <div className="aspect-[16/10] overflow-hidden rounded-lg bg-[#17284b]">
                        {post.image_url ? (
                          <img
                            src={post.image_url}
                            alt={post.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-lg font-bold text-white/30">
                            TEMPULLI
                          </div>
                        )}
                      </div>

                      <p className="mb-2 mt-4 text-xs font-bold uppercase tracking-wider text-[#D41C3D]">
                        {post.subcategory || post.category}
                      </p>

                      <h2 className="text-xl font-bold leading-snug group-hover:text-[#ff647e]">
                        {post.title}
                      </h2>

                      {post.created_at && (
                        <p className="mt-3 text-xs text-white/40">
                          {new Date(post.created_at).toLocaleDateString("sq-AL")}
                        </p>
                      )}
                    </article>
                  </Link>
                );
              })}
            </div>

            {pages > 1 && (
              <nav
                aria-label="Faqet e lajmeve"
                className="mt-14 flex flex-wrap items-center justify-center gap-2"
              >
                {page > 1 && (
                  <Link
                    href={pageHref(page - 1)}
                    className="rounded-lg border border-white/20 px-4 py-3 text-sm hover:bg-white/10"
                  >
                    ←
                  </Link>
                )}

                {Array.from({ length: pages }, (_, i) => i + 1)
                  .filter((p) =>
                    p === 1 ||
                    p === pages ||
                    Math.abs(p - page) <= 2
                  )
                  .map((p) => (
                    <Link
                      key={p}
                      href={pageHref(p)}
                      aria-current={p === page ? "page" : undefined}
                      className={`min-w-11 rounded-lg border px-4 py-3 text-center text-sm font-bold ${
                        p === page
                          ? "border-[#D41C3D] bg-[#D41C3D] text-white"
                          : "border-white/20 hover:bg-white/10"
                      }`}
                    >
                      {p}
                    </Link>
                  ))}

                {page < pages && (
                  <Link
                    href={pageHref(page + 1)}
                    className="rounded-lg border border-white/20 px-4 py-3 text-sm hover:bg-white/10"
                  >
                    →
                  </Link>
                )}
              </nav>
            )}
          </>
        )}
      </section>

      <Footer />
    </main>
  );
}

/* Lista rifreskohet cdo 60 sekonda, qe lajmet e reja te dalin pa ri-publikim. */
export const revalidate = 60;
