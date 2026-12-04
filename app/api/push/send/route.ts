import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { setVapidDetails, sendNotification } from "web-push";

/* Dergon nje njoftim push te te gjithe lexuesit qe e kane pranuar.
   Vetem admini (me token te vlefshem) mund ta perdore. */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

function cleanUrl(value: unknown) {
  const v = typeof value === "string" ? value.trim() : "";
  if (!v) return "/";
  if (v.startsWith("/") && !v.startsWith("//")) return v.slice(0, 500);
  try {
    const u = new URL(v);
    if (/(^|\.)tempulli\.info$/.test(u.hostname)) return (u.pathname + u.search).slice(0, 500);
  } catch {}
  return "/";
}

function cleanImage(value: unknown) {
  const v = typeof value === "string" ? value.trim() : "";
  try {
    const u = new URL(v);
    return u.protocol === "https:" ? u.href.slice(0, 1000) : undefined;
  } catch {
    return undefined;
  }
}

export async function POST(request: NextRequest) {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return NextResponse.json({ error: "Kyçu si admin." }, { status: 401 });

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    }
  );

  const { data: userData, error: userError } = await supabase.auth.getUser(token);
  if (userError || userData.user?.app_metadata?.role !== "admin") {
    return NextResponse.json({ error: "Nuk keni qasje." }, { status: 403 });
  }

  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!publicKey || !privateKey) {
    return NextResponse.json(
      { error: "Mungojnë çelësat VAPID në Vercel (NEXT_PUBLIC_VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY)." },
      { status: 500 }
    );
  }
  setVapidDetails(process.env.VAPID_SUBJECT || "https://www.tempulli.info", publicKey, privateKey);

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Të dhëna të pavlefshme." }, { status: 400 });
  }

  const title = String(body.title || "").trim().slice(0, 120);
  const text = String(body.body || "").trim().slice(0, 300);
  if (!title) return NextResponse.json({ error: "Shkruaj titullin." }, { status: 400 });

  const payload = JSON.stringify({
    title,
    body: text,
    url: cleanUrl(body.url),
    image: cleanImage(body.image),
    tag: `tempulli-${Date.now()}`,
  });

  const { data: subs, error } = await supabase.rpc("get_push_subscriptions");
  if (error) {
    return NextResponse.json({ error: `Lista e lexuesve nuk u lexua: ${error.message}` }, { status: 500 });
  }

  const list = (subs as { endpoint: string; p256dh: string; auth: string }[]) || [];
  let sent = 0;
  let failed = 0;
  let removed = 0;

  for (let i = 0; i < list.length; i += 50) {
    const batch = list.slice(i, i + 50);
    const results = await Promise.allSettled(
      batch.map((s) =>
        sendNotification(
          { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          payload,
          { TTL: 6 * 3600, urgency: "high" }
        )
      )
    );
    for (let j = 0; j < results.length; j++) {
      const r = results[j];
      if (r.status === "fulfilled") {
        sent++;
      } else {
        failed++;
        const code = (r.reason as { statusCode?: number })?.statusCode;
        if (code === 404 || code === 410) {
          removed++;
          await supabase.rpc("remove_push_subscription", { p_endpoint: batch[j].endpoint });
        }
      }
    }
  }

  await supabase.from("push_log").insert({ title, body: text, url: cleanUrl(body.url), sent, failed });

  return NextResponse.json({ sent, failed, removed, total: list.length });
}
