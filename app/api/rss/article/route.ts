import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

/* Merr tekstin e plote te nje lajmi nga burimi (vetem per adminin, si reference per rishkrim). */
export const dynamic = "force-dynamic";

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

const clean = (s: string) =>
  s
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;|&#8217;|&#8216;/g, "'")
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&#8211;|&#8212;/g, "–")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

export async function POST(request: NextRequest) {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return NextResponse.json({ error: "Kyçu si admin." }, { status: 401 });
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: u, error: ue } = await supabase.auth.getUser(token);
  if (ue || u.user?.app_metadata?.role !== "admin") return NextResponse.json({ error: "Nuk keni qasje." }, { status: 403 });

  const url = String((await request.json().catch(() => ({})))?.url || "");
  if (!/^https?:\/\//i.test(url)) return NextResponse.json({ error: "Linku nuk është i vlefshëm." }, { status: 400 });

  try {
    const r = await fetch(url, { headers: { "User-Agent": UA, "Accept-Language": "sq,en;q=0.8" }, signal: AbortSignal.timeout(10000), redirect: "follow" });
    if (!r.ok) return NextResponse.json({ error: `Burimi u përgjigj me gabim ${r.status}.` }, { status: 502 });
    const html = (await r.text()).slice(0, 2_000_000);
    // pjesa kryesore: <article> nese ka, perndryshe gjithe faqja pa menu/footer
    const art = html.match(/<article[\s\S]*?<\/article>/i)?.[0] || html;
    const body = art.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<nav[\s\S]*?<\/nav>|<footer[\s\S]*?<\/footer>|<aside[\s\S]*?<\/aside>|<figure[\s\S]*?<\/figure>/gi, " ");
    const paras = [...body.matchAll(/<(p|h2|h3|li)[^>]*>([\s\S]*?)<\/\1>/gi)]
      .map((m) => ({ tag: m[1].toLowerCase(), t: clean(m[2]) }))
      .filter((p) => p.t.length > (p.tag === "p" ? 40 : 8) && !/cookie|abonohu|subscribe|lexo edhe|shiko edhe|të ngjashme|copyright|©/i.test(p.t));
    const seen = new Set<string>();
    const text = paras
      .filter((p) => (seen.has(p.t) ? false : (seen.add(p.t), true)))
      .map((p) => (p.tag === "p" ? p.t : p.tag === "li" ? `- ${p.t}` : `## ${p.t}`))
      .join("\n\n")
      .slice(0, 20000);
    if (!text) return NextResponse.json({ error: "Teksti nuk u gjet në këtë faqe (mund të jetë video ose faqe e mbyllur)." }, { status: 422 });
    return NextResponse.json({ text }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Faqja e burimit nuk u hap." }, { status: 504 });
  }
}
