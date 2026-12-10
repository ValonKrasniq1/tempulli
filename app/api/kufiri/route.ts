import { NextResponse } from "next/server";
import { getMpbBorder } from "../../../lib/mpb";
import { supabase } from "../../../lib/supabase";

/* Te dhenat per faqen Kufiri sot: Kosova (MPB, live) + rruget drejt Kosoves (i perditeson admini). */
export const revalidate = 60;

export async function GET() {
  const [mpb, { data }] = await Promise.all([getMpbBorder(), supabase.from("border_crossings").select("*").order("sort_order")]);
  return NextResponse.json(
    { mpb, crossings: data || [], at: new Date().toISOString() },
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" } }
  );
}
