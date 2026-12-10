import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

/* Merr lajmet nga nje RSS (vetem per adminin). Kthen titullin, linkun, nje pershkrim te shkurter,
   daten dhe foton. Lajmet nuk publikohen vete: admini zgjedh, i rishkruan dhe i miraton. */
export const dynamic = "force-dynamic";

const decode = (s: string) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/g, "&");

const strip = (s: string) => decode(s).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

function tag(block: string, name: string) {
  const m = block.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, "i"));
  return m ? m[1] : "";
}

function parse(xml: string) {
  const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) || [];
  return blocks.slice(0, 40).map((b) => {
    const title = strip(tag(b, "title"));
    let link = strip(tag(b, "link"));
    if (!link) link = b.match(/<link[^>]*href="([^"]+)"/i)?.[1] || "";
    const desc = strip(tag(b, "description") || tag(b, "summary") || tag(b, "content:encoded"))
      .replace(/(The post|Artikulli|Postimi)\s.+?(appeared first on|u publikua (fillimisht|për herë të parë)).*$/i, "")
      .replace(/\[(…|\.\.\.|&hellip;)\]\s*$/, "…")
      .trim();
    const date = strip(tag(b, "pubDate") || tag(b, "published") || tag(b, "updated") || tag(b, "dc:date"));
    const image =
      b.match(/<media:(?:content|thumbnail)[^>]*url="([^"]+)"/i)?.[1] ||
      b.match(/<enclosure[^>]*url="([^"]+)"[^>]*type="image/i)?.[1] ||
      decode(tag(b, "description") + tag(b, "content:encoded")).match(/<img[^>]*src="([^"]+)"/i)?.[1] ||
      "";
    const t = Date.parse(date);
    return { title, link, excerpt: desc.slice(0, 320), date: Number.isFinite(t) ? new Date(t).toISOString() : null, image };
  }).filter((i) => i.title && i.link);
}

export async function POST(request: NextRequest) {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return NextResponse.json({ error: "Kyçu si admin." }, { status: 401 });
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: u, error: ue } = await supabase.auth.getUser(token);
  if (ue || u.user?.app_metadata?.role !== "admin") return NextResponse.json({ error: "Nuk keni qasje." }, { status: 403 });

  let url = "";
  try {
    url = String((await request.json())?.url || "");
  } catch {}
  if (!/^https?:\/\//i.test(url)) return NextResponse.json({ error: "Linku i RSS nuk është i vlefshëm." }, { status: 400 });

  // Gjen RSS-in vete: provon linkun, pastaj <link rel="alternate"> te faqja, pastaj /feed, /rss...
  const get = async (u: string) => {
    try {
      const r = await fetch(u, {
        headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 TempulliRSS/1.0", "Accept-Language": "sq,en;q=0.8", Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml, text/html, */*" },
        signal: AbortSignal.timeout(9000),
        cache: "no-store",
        redirect: "follow",
      });
      if (!r.ok) return null;
      return (await r.text()).slice(0, 3_000_000);
    } catch {
      return null;
    }
  };

  const tried = new Set<string>();
  const queue = [url];
  let found: { items: ReturnType<typeof parse>; feed: string } | null = null;
  while (queue.length && tried.size < 7 && !found) {
    const u = queue.shift()!;
    if (tried.has(u)) continue;
    tried.add(u);
    const body = await get(u);
    if (!body) continue;
    const items = parse(body);
    if (items.length) {
      found = { items, feed: u };
      break;
    }
    if (tried.size === 1) {
      const alt = [...body.matchAll(/<link[^>]+type=["']application\/(?:rss|atom)\+xml["'][^>]*>/gi)]
        .map((m) => m[0].match(/href=["']([^"']+)["']/i)?.[1])
        .filter(Boolean) as string[];
      const base = new URL(u);
      for (const a of alt) queue.push(new URL(decode(a), base).toString());
      const root = `${base.protocol}//${base.host}`;
      for (const sfx of ["/feed", "/rss", "/feed/rss", "/rss.xml", "/feed.xml"]) queue.push(root + sfx);
    }
  }

  if (!found) {
    return NextResponse.json({ error: "Nuk u gjet RSS në këtë faqe. Provo linkun e saktë të RSS-it." }, { status: 422 });
  }
  return NextResponse.json({ items: found.items, feed: found.feed }, { headers: { "Cache-Control": "no-store" } });
}
