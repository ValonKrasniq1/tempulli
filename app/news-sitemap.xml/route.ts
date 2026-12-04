import { supabase } from "../../lib/supabase";
import { SITE_URL, SITE_NAME, xmlEscape } from "../../lib/site";

/* Google News sitemap: vetem lajmet e 48 oreve te fundit (rregull i Google News). */
export const revalidate = 300;

export async function GET() {
  const since = new Date(Date.now() - 48 * 3600 * 1000).toISOString();
  const { data } = await supabase
    .from("posts")
    .select("title,slug,created_at")
    .eq("status", "published")
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(1000);

  const items = (data || [])
    .map(
      (p) => `  <url>
    <loc>${SITE_URL}/article/${xmlEscape(p.slug)}</loc>
    <news:news>
      <news:publication>
        <news:name>${SITE_NAME}</news:name>
        <news:language>sq</news:language>
      </news:publication>
      <news:publication_date>${new Date(p.created_at).toISOString()}</news:publication_date>
      <news:title>${xmlEscape(p.title)}</news:title>
    </news:news>
  </url>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${items}
</urlset>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=300" },
  });
}
