import type { Metadata } from "next";
import EditorialNav from "../../../components/EditorialNav";
import Footer from "../../../components/Footer";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";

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

const categoryConfig: Record<string, {
  title: string;
  filters: string[];
}> = {
  kosova: {
    title: "KOSOVË",
    filters: [
      "category.eq.KOSOVË",
      "subcategory.eq.Kosovë",
    ],
  },
  bota: {
    title: "BOTA",
    filters: [
      "subcategory.eq.Botë",
      "subcategory.eq.Evropë",
      "subcategory.eq.Rajon",
    ],
  },
  sport: {
    title: "SPORT",
    filters: ["category.eq.SPORT"],
  },
  teknologji: {
    title: "TEKNOLOGJI",
    filters: [
      "category.eq.TEKNOLOGJI",
      "category.eq.TECH & AUTO",
    ],
  },
  magazina: {
    title: "MAGAZINA",
    filters: ["category.eq.MAGAZINA"],
  },
  shendeti: {
    title: "SHËNDETI",
    filters: ["subcategory.eq.Shëndeti"],
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const config = categoryConfig[slug];
  const name = config
    ? config.title.charAt(0) + config.title.slice(1).toLowerCase()
    : slug.replaceAll("-", " ");
  return {
    title: `Lajme ${name}`,
    description: `Lajmet më të fundit nga kategoria ${name} në Tempulli – portal lajmesh në gjuhën shqipe.`,
    alternates: { canonical: `/category/${slug}` },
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

  const basePath =
    slug === "kosova" ? "/kosove" :
    slug === "sport" ? "/sport" :
    `/category/${slug}`;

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

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const pageHref = (p: number) =>
    p === 1 ? basePath : `${basePath}?page=${p}`;

  return (
    <main className="min-h-screen bg-[#0B0D0F] text-white">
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
          <p className="py-12 text-white/60">
            Nuk ka ende lajme të publikuara në këtë kategori.
          </p>
        ) : (
          <>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => {
                const articleHref =
                  `/article/${post.slug}?from=${encodeURIComponent(basePath)}&page=${page}`;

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