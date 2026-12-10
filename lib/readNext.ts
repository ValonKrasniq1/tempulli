import { supabase } from "./supabase";

/* "Lexo edhe" + "Me te lexuarat": e mban lexuesin ne portal pasi mbaron lajmin. */
export type ReadItem = { title: string; slug: string; image_url: string | null; category: string | null; created_at?: string | null };

const COLS = "title, slug, image_url, category, created_at";

export async function getReadNext(post: { id: number; slug: string; category: string | null }) {
  // 1) Lajme nga e njejta rubrike
  const { data: same } = await supabase
    .from("posts")
    .select(COLS)
    .eq("status", "published")
    .eq("category", post.category ?? "")
    .neq("id", post.id)
    .order("created_at", { ascending: false })
    .limit(6);
  const related = (same as ReadItem[] | null) ?? [];

  // Rubrike me pak lajme: plotesohet me lajmet e fundit
  if (related.length < 4) {
    const { data: latest } = await supabase
      .from("posts")
      .select(COLS)
      .eq("status", "published")
      .neq("id", post.id)
      .order("created_at", { ascending: false })
      .limit(8);
    const seen = new Set(related.map((r) => r.slug));
    for (const r of (latest as ReadItem[] | null) ?? []) {
      if (related.length >= 6) break;
      if (!seen.has(r.slug)) { related.push(r); seen.add(r.slug); }
    }
  }

  // 2) Me te lexuarat e 48 oreve te fundit
  let popular: ReadItem[] = [];
  try {
    const { data: top } = await supabase.rpc("get_most_read", { p_hours: 48, p_limit: 10 });
    const skip = new Set([post.slug, ...related.slice(0, 4).map((r) => r.slug)]);
    const slugs = ((top as { slug: string }[] | null) ?? []).map((t) => t.slug).filter((s) => !skip.has(s)).slice(0, 5);
    if (slugs.length) {
      const { data: rows } = await supabase.from("posts").select(COLS).eq("status", "published").in("slug", slugs);
      const bySlug = new Map(((rows as ReadItem[] | null) ?? []).map((r) => [r.slug, r]));
      popular = slugs.map((s) => bySlug.get(s)).filter((x): x is ReadItem => !!x);
    }
  } catch {}

  return { related, popular };
}
