import type { MetadataRoute } from "next";
import { supabase } from "../lib/supabase";
import { SITE_URL, SECTIONS } from "../lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { data: posts } = await supabase
    .from("posts")
    .select("*")
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .limit(10000);

  const now = new Date();

  const sections: MetadataRoute.Sitemap = SECTIONS.map((s) => ({
    url: `${SITE_URL}${s.path}`,
    lastModified: now,
    changeFrequency: "hourly",
    priority: 0.8,
  }));

  const seen = new Set<string>();
  const unique = (posts || []).filter((post: any) => {
    if (!post.slug || seen.has(post.slug)) return false;
    seen.add(post.slug);
    return true;
  });

  const articles: MetadataRoute.Sitemap = unique.map((post: any) => ({
    url: `${SITE_URL}/article/${post.slug}`,
    lastModified: post.updated_at || post.created_at,
    changeFrequency: "daily",
    priority: 0.7,
    ...(post.image_url ? { images: [post.image_url] } : {}),
  }));

  return [
    { url: SITE_URL, lastModified: now, changeFrequency: "always", priority: 1 },
    ...sections,
    ...articles,
  ];
}
