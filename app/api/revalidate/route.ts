/* Pas publikimit / ndryshimit / fshirjes se nje lajmi: fshin cache-n e faqeve qe lajmi te dale menjehere
   (ballina, rubrikat, Tech, Sport, lajmi vete), pa pritur 1–5 minuta. Vetem per adminin. */
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return NextResponse.json({ error: "Kyçu si admin." }, { status: 401 });
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: u, error } = await supabase.auth.getUser(token);
  if (error || u.user?.app_metadata?.role !== "admin") return NextResponse.json({ error: "Nuk keni qasje." }, { status: 403 });

  // I gjithe portali (te gjitha faqet qe ruhen ne cache) rifreskohet ne kerkesen e radhes
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
