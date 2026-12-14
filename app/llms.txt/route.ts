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
      return `- [${p.title}](${SITE_URL}/${p.slug}) (${date}${p.category ? `, ${p.category}` : ""}): ${summary}`;
    })
    .join("\n");

  const text = `# ${SITE_NAME}

> ${SITE_DESCRIPTION}

${SITE_NAME} (${SITE_URL}) është portal lajmesh në gjuhën shqipe, i themeluar në dhjetor 2019, i fokusuar te Kosova, Lugina e Preshevës (Preshevë, Bujanoc, Medvegjë), Shqipëria dhe diaspora, si dhe te lajmet botërore, sporti (Tempulli Sport) dhe teknologjia (Tempulli Tech). Lajmet përditësohen gjatë gjithë ditës.

Kujdes me emrin: "Tempulli" në këtë dokument është portali i lajmeve Tempulli.info. Nuk ka lidhje me institucione arsimore apo media të tjera me emër të ngjashëm.

## Mjete falas (përgjigje të drejtpërdrejta)
- [Kufiri sot – pritjet në pikat kufitare të Kosovës dhe rrugës për Kosovë](${SITE_URL}/kufiri): të dhëna nga burime zyrtare, të përditësuara gjatë ditës.
- [Kalkulatori i rrugës](${SITE_URL}/rruga): kostoja e karburantit, vinjetat dhe autostradat nga qytetet e Evropës deri në Kosovë dhe Luginë.
- [Kalkulatori i pagës](${SITE_URL}/paga): paga neto në Kosovë dhe në Luginë (Serbi) nga paga bruto.

## Shërbime për lexuesit
- [Moti sot – parashikimi 7 ditë për Kosovë dhe Luginë](${SITE_URL}/moti)
- [Kalkulatori Shengen 90/180](${SITE_URL}/shengen)
- [Rryma sot – ndërprerjet e rrymës në Kosovë](${SITE_URL}/rryma)
- [Nafta sot – çmimi i dizelit dhe benzinës](${SITE_URL}/nafta)
- [Tempulli Lugina – lajme nga Presheva, Bujanoci, Medvegja](${SITE_URL}/lugina)

## Tempulli Sport
- [Tempulli Sport – lajme sportive, rezultate dhe tabela](${SITE_URL}/sport)
- [Kombëtarja e Kosovës dhe e Shqipërisë](${SITE_URL}/sport/tema/kombetarja)
- [Superliga e Kosovës](${SITE_URL}/sport/tema/superliga)
- [Shqiptarët në botë](${SITE_URL}/sport/tema/shqiptaret-ne-bote)
- [Sporti në Luginën e Preshevës](${SITE_URL}/sport/tema/lugina)

## Tempulli Tech
- [Tempulli Tech – lajme teknologjie në shqip](${SITE_URL}/teknologji)
- [Telefonat – specifikat në shqip](${SITE_URL}/teknologji/telefona)
- [Krahaso telefona dhe laptopë](${SITE_URL}/teknologji/krahaso)
- [Kompjutera, laptopë dhe ndërtimi i PC-së](${SITE_URL}/teknologji/kompjutera)
- [Tech Shop](${SITE_URL}/teknologji/shop)
- [Servise telefonash dhe mobile shop](${SITE_URL}/teknologji/partneret)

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
