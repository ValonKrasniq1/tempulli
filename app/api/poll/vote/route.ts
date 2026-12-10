import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import { supabase } from "../../../../lib/supabase";

export const dynamic = "force-dynamic";

function deviceOf(ua: string) {
  if (/ipad|tablet|kindle|silk|playbook/i.test(ua) || (/android/i.test(ua) && !/mobile/i.test(ua))) return "tablet";
  if (/mobi|iphone|ipod|android|windows phone/i.test(ua)) return "telefon";
  return "kompjuter";
}

export async function POST(req: NextRequest) {
  const secret = process.env.POLL_SECRET;
  if (!secret) return NextResponse.json({ error: "POLL_SECRET mungon" }, { status: 500 });

  let body: { poll?: number; option?: number; voter?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Kërkesë e pavlefshme" }, { status: 400 });
  }
  const { poll, option, voter } = body;
  if (!Number.isFinite(poll) || !Number.isFinite(option) || typeof voter !== "string") {
    return NextResponse.json({ error: "Kërkesë e pavlefshme" }, { status: 400 });
  }

  const h = req.headers;
  let city = h.get("x-vercel-ip-city") || "";
  try {
    city = decodeURIComponent(city);
  } catch {}
  const country = h.get("x-vercel-ip-country") || "";
  const ip = (h.get("x-forwarded-for") || "").split(",")[0].trim() || h.get("x-real-ip") || "";
  // IP nuk ruhet: ruhet vetem nje "gjurme" e pakthyeshme
  const ipHash = ip ? createHash("sha256").update(`${ip}|${secret}`).digest("hex").slice(0, 32) : null;

  const { data, error } = await supabase.rpc("vote_poll2", {
    p_poll: poll,
    p_option: option,
    p_voter: voter,
    p_city: city || null,
    p_country: country || null,
    p_device: deviceOf(h.get("user-agent") || ""),
    p_ip_hash: ipHash,
    p_key: secret,
  });

  if (error) {
    const limit = /LIMIT/.test(error.message);
    return NextResponse.json(
      { error: limit ? "Nga ky rrjet janë dhënë tashmë 3 vota për këtë sondazh." : "Vota nuk u regjistrua." },
      { status: limit ? 429 : 400 }
    );
  }
  return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
}
