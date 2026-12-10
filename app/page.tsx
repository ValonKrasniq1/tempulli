import type { Metadata } from "next";
import EditorialHome, { type Article } from "../components/EditorialHome";
import { supabase } from "../lib/supabase";
import { SITE_TITLE, SITE_URL, absoluteUrl, jsonLd } from "../lib/site";

/* Ballina ngarkohet ne server dhe rifreskohet cdo 60 sekonda,
   qe Google dhe AI-te te shohin lajmet direkt ne HTML. */
export const revalidate = 60;

export const metadata: Metadata = {
  title: { absolute: SITE_TITLE },
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const { data } = await supabase
    .from("posts")
    .select("id,title,slug,category,subcategory,image_url,lead,created_at,updated_at,is_featured,is_sidebar")
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .limit(80);

  const articles = (data as Article[]) || [];

  // "Më të lexuarat" (SQL 08). Nese funksioni s'ekziston ende, seksioni thjesht nuk shfaqet.
  let mostRead: (Article & { views: number })[] = [];
  try {
    const { data: top } = await supabase.rpc("get_most_read", { p_hours: 24, p_limit: 6 });
    const rows = (top as { slug: string; views: number }[] | null) || [];
    if (rows.length) {
      const { data: posts } = await supabase
        .from("posts")
        .select("id,title,slug,category,subcategory,image_url,lead,created_at")
        .eq("status", "published")
        .in("slug", rows.map((r) => r.slug))
        .order("created_at", { ascending: false });
      const bySlug = new Map<string, Article>();
      for (const p of (posts as Article[]) || []) if (!bySlug.has(p.slug)) bySlug.set(p.slug, p);
      mostRead = rows
        .map((r) => {
          const a = bySlug.get(r.slug);
          return a ? { ...a, views: Number(r.views) } : null;
        })
        .filter((x): x is Article & { views: number } => x !== null);
    }
  } catch {}

  // Lista e lajmeve kryesore te ballines (per Google "Top stories" / AI)
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Lajmet kryesore në Tempulli",
    url: SITE_URL,
    itemListElement: articles.slice(0, 20).map((a, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: absoluteUrl(`/${a.slug}`),
      name: a.title,
    })),
  };

  return (
    <>
      <h1 className="sr-only">{SITE_TITLE}</h1>
      {articles.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(itemList)} />
      )}
      <EditorialHome initialArticles={articles} mostRead={mostRead} />
    </>
  );
}
