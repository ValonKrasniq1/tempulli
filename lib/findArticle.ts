import { supabase } from "./supabase";

/* Gjen lajmin e duhur per nje adrese te vjeter/te gabuar (lajm me titull te ndryshuar,
   link i vjeter nga Facebook, adresa nga faqja e vjeter 2019 etj.). Kthen slug-un ose null. */
export function normalizeSlug(raw: string): string {
  let s = raw;
  try { s = decodeURIComponent(raw); } catch {}
  return s
    .toLowerCase()
    .replace(/\.(html?|php)$/, "")
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[_\s]+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function findArticleSlug(raw: string, exclude?: string): Promise<string | null> {
  const s = normalizeSlug(raw);
  if (s.length < 8) return null;

  const tryPrefix = async (p: string) => {
    const { data } = await supabase
      .from("posts")
      .select("slug")
      .eq("status", "published")
      .ilike("slug", `${p}%`)
      .order("created_at", { ascending: false })
      .limit(1);
    const f = (data as { slug: string }[] | null)?.[0]?.slug;
    return f && f !== exclude ? f : null;
  };

  // 0) adrese e shkurtuar (p.sh. "/article/qeveria-ha" nga nje link i prere): vetem fillimi
  if (s.length < 12) return s.includes("-") ? tryPrefix(s) : null;

  // 1) e njejta adrese, ose fillimi i saj (titulli u shkurtua/zgjat)
  const a = (await tryPrefix(s)) || (s.length > 40 ? await tryPrefix(s.slice(0, 40)) : null) || (s.length > 24 ? await tryPrefix(s.slice(0, 24)) : null);
  if (a) return a;

  // 2) fjalet kryesore te titullit (te pakten 3 fjale me 4+ shkronja)
  const words = s.split("-").filter((w) => w.length >= 4).slice(0, 5);
  if (words.length >= 3) {
    let q = supabase.from("posts").select("slug").eq("status", "published");
    for (const w of words.slice(0, 4)) q = q.ilike("slug", `%${w}%`);
    const { data } = await q.order("created_at", { ascending: false }).limit(1);
    const f = (data as { slug: string }[] | null)?.[0]?.slug;
    if (f && f !== exclude) return f;
  }
  return null;
}
