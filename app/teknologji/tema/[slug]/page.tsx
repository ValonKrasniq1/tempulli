/* Temat e Tempulli Tech: /teknologji/tema/ai, /telefona, /vetura, /lojera, /recensione, /krahasime */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "../../../../lib/supabase";
import { TECH_TOPICS, topicBySlug } from "../../../../lib/tech";

export const revalidate = 300;
type Props = { params: Promise<{ slug: string }> };
type Post = { id: string; title: string; slug: string; image_url: string | null; lead: string | null; created_at: string };

export function generateStaticParams() {
  return TECH_TOPICS.map((t) => ({ slug: t.slug }));
}

async function getPosts(slug: string) {
  const t = topicBySlug(slug);
  if (!t) return [];
  const or = t.words.flatMap((w) => [`title.ilike.%${w}%`, `lead.ilike.%${w}%`]).join(",");
  const { data } = await supabase
    .from("posts")
    .select("id,title,slug,image_url,lead,created_at")
    .eq("status", "published")
    .in("category", ["Tech & Auto", "TEKNOLOGJI"])
    .or(or)
    .order("created_at", { ascending: false })
    .limit(36);
  return (data as Post[] | null) || [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const t = topicBySlug(slug);
  if (!t) return { title: "Tema nuk u gjet", robots: { index: false } };
  const posts = await getPosts(slug);
  return {
    title: `${t.name} – Lajme në shqip`,
    description: `Lajmet më të fundit për ${t.name} në shqip nga Tempulli Tech.`,
    alternates: { canonical: `/teknologji/tema/${t.slug}` },
    robots: posts.length ? undefined : { index: false },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const t = topicBySlug(slug);
  if (!t) notFound();
  const posts = await getPosts(slug);

  return (
    <>
      <main className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
        <h1 className="text-3xl font-black sm:text-4xl">
          <span className="tp-t-accent">#</span>{t.name}
        </h1>
        {posts.length === 0 ? (
          <p className="tp-box-text mt-6">S&apos;ka ende lajme për këtë temë. <Link href="/teknologji" className="tp-t-accent font-bold">Shiko të gjitha lajmet tech →</Link></p>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <Link key={p.id} href={`/${p.slug}`} className="tp-t-card group overflow-hidden rounded-2xl">
                <div className="aspect-[16/9] overflow-hidden bg-black/30">
                  {p.image_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.image_url} alt={p.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  )}
                </div>
                <div className="p-4">
                  <h2 className="tp-t-title line-clamp-3 font-extrabold leading-snug">{p.title}</h2>
                  {p.lead && <p className="tp-t-text mt-1.5 line-clamp-2 text-sm">{p.lead}</p>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
