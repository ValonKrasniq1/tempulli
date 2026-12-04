import { supabase } from "../../lib/supabase";
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION, SITE_LOGO, xmlEscape, plainText } from "../../lib/site";

/* RSS: per Google News, agregatoret, aplikacionet e lajmeve dhe AI. */
export const revalidate = 300;

export async function GET() {
  const { data } = await supabase
    .from("posts")
    .select("title,slug,lead,content,category,image_url,created_at")
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .limit(50);

  const items = (data || [])
    .map((p) => {
      const url = `${SITE_URL}/article/${p.slug}`;
      const desc = plainText(p.lead || p.content, 300);
      return `    <item>
      <title>${xmlEscape(p.title)}</title>
      <link>${xmlEscape(url)}</link>
      <guid isPermaLink="true">${xmlEscape(url)}</guid>
      <pubDate>${new Date(p.created_at).toUTCString()}</pubDate>
      ${p.category ? `<category>${xmlEscape(p.category)}</category>` : ""}
      <description>${xmlEscape(desc)}</description>
      ${p.image_url ? `<media:content url="${xmlEscape(p.image_url)}" medium="image" />` : ""}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${SITE_NAME} – Lajmet e fundit</title>
    <link>${SITE_URL}</link>
    <description>${xmlEscape(SITE_DESCRIPTION)}</description>
    <language>sq</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
    <image><url>${SITE_LOGO}</url><title>${SITE_NAME}</title><link>${SITE_URL}</link></image>
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=300" },
  });
}
