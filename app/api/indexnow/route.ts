import { createClient } from "@supabase/supabase-js";
import { SITE_URL } from "../../../lib/site";

/* IndexNow: i njofton menjehere Bing, Yandex, Seznam, Naver etj. kur publikohet/ndryshohet nje lajm.
   Celesi eshte publik me dizajn (gjendet te /d20ec3f6776035060c096e3162fb2150.txt). */
const KEY = "d20ec3f6776035060c096e3162fb2150";

export async function POST(req: Request) {
  // Vetem admini (perndryshe kushdo mund ta perdorte celesin tone per te derguar adresa ne Bing)
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return Response.json({ ok: false }, { status: 401 });
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: u, error: ue } = await sb.auth.getUser(token);
  if (ue || u.user?.app_metadata?.role !== "admin") return Response.json({ ok: false }, { status: 403 });

  let paths: unknown = [];
  try {
    paths = (await req.json())?.paths;
  } catch {}
  const list = (Array.isArray(paths) ? paths : [])
    .filter((p): p is string => typeof p === "string" && p.startsWith("/") && !p.startsWith("//") && p.length < 300)
    .slice(0, 20);
  if (!list.length) return Response.json({ ok: false }, { status: 400 });

  const host = new URL(SITE_URL).host;
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host, key: KEY, keyLocation: `${SITE_URL}/${KEY}.txt`, urlList: list.map((p) => `${SITE_URL}${p}`) }),
  }).catch(() => null);

  return Response.json({ ok: !!res && res.status < 300, status: res?.status ?? 0 });
}
