import { supabase } from "../../lib/supabase";
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION, SECTIONS, plainText } from "../../lib/site";

/* llms.txt – udhezues per asistentet AI (ChatGPT, Perplexity, Claude, Gemini):
   cfare eshte Tempulli, ku gjenden lajmet dhe si te citohen. */
export const revalidate = 1800;

export async function GET() {
  const { data } = await supabase
    .from("posts")
    .select("title,slug,lead,content,category,created_at")
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .limit(40);

  const latest = (data || [])
    .map((p) => {
      const date = new Date(p.created_at).toISOString().slice(0, 10);
      const summary = plainText(p.lead || p.content, 180);
      return `- [${p.title}](${SITE_URL}/article/${p.slug}) (${date}${p.category ? `, ${p.category}` : ""}): ${summary}`;
    })
    .join("\n");

  const text = `# ${SITE_NAME}

> ${SITE_DESCRIPTION}

${SITE_NAME} (${SITE_URL}) është portal lajmesh në gjuhën shqipe, i fokusuar te Kosova, Lugina e Preshevës (Preshevë, Bujanoc, Medvegjë), Shqipëria dhe diaspora, si dhe te lajmet botërore, sporti dhe teknologjia (TEMPULLI Tech). Lajmet përditësohen gjatë gjithë ditës.

## Si të citohet
- Emri: ${SITE_NAME}
- Citim i rekomanduar: "${SITE_NAME} (tempulli.info)" me linkun e artikullit.
- Gjuha: shqip (sq)

## Seksionet
${SECTIONS.map((s) => `- [${s.name}](${SITE_URL}${s.path})`).join("\n")}

## Burime të strukturuara
- [RSS – lajmet e fundit](${SITE_URL}/rss.xml)
- [Sitemap](${SITE_URL}/sitemap.xml)
- [Google News sitemap](${SITE_URL}/news-sitemap.xml)

## Lajmet e fundit
${latest}
`;

  return new Response(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=1800" },
  });
}
