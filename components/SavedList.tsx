"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";
import { getSaved, setSaved, SAVED_EVENT } from "../lib/saved";
import { rubrikaLabel } from "../lib/rubrikat";

type Item = { id: number; title: string; slug: string; image_url: string | null; category: string | null; created_at: string | null };

/* Lista e lajmeve te ruajtura – lexohen nga browser-i, lajmet merren sipas ID-ve. */
export default function SavedList() {
  const [ids, setIds] = useState<number[] | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const sync = () => setIds(getSaved());
    sync();
    window.addEventListener(SAVED_EVENT, sync);
    return () => window.removeEventListener(SAVED_EVENT, sync);
  }, []);

  useEffect(() => {
    if (ids === null) return;
    if (!ids.length) { setItems([]); setLoading(false); return; }
    let on = true;
    (async () => {
      const { data } = await supabase
        .from("posts")
        .select("id,title,slug,image_url,category,created_at")
        .eq("status", "published")
        .in("id", ids.slice(-200));
      if (!on) return;
      const byId = new Map(((data as Item[] | null) ?? []).map((p) => [p.id, p]));
      // me i fundit i ruajturi del i pari
      setItems([...ids].reverse().map((i) => byId.get(i)).filter((x): x is Item => !!x));
      setLoading(false);
    })();
    return () => { on = false; };
  }, [ids]);

  const remove = (id: number) => setSaved(getSaved().filter((x) => x !== id));
  const clearAll = () => { if (window.confirm("T'i heq të gjitha lajmet e ruajtura?")) setSaved([]); };

  if (loading) return <p className="py-16 text-center text-white/50">Duke i hapur lajmet e ruajtura…</p>;

  if (!items.length)
    return (
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-14 text-center">
        <svg className="mx-auto mb-4 text-[#f04b68]" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4V3Z" /></svg>
        <p className="text-lg font-extrabold text-white">S&apos;ke ende lajme të ruajtura</p>
        <p className="mx-auto mt-2 max-w-md text-white/60">Kur lexon një lajm, shtyp <b className="text-white">Ruaj lajmin</b> dhe e gjen këtu për ta lexuar më vonë. Ruhen vetëm në këtë pajisje.</p>
        <Link href="/lajmet" className="tp-t-white mt-6 inline-flex rounded-full bg-[#D41C3D] px-5 py-2.5 text-sm font-bold text-white">Shiko lajmet e fundit</Link>
      </div>
    );

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-white/60">{items.length} {items.length === 1 ? "lajm i ruajtur" : "lajme të ruajtura"} · vetëm në këtë pajisje</p>
        <button type="button" onClick={clearAll} className="text-sm font-semibold text-white/50 underline-offset-2 hover:text-white hover:underline">Hiqi të gjitha</button>
      </div>
      <ul className="divide-y divide-white/10 border-y border-white/10">
        {items.map((p) => (
          <li key={p.id} className="flex items-center gap-4 py-4">
            <Link href={`/${p.slug}`} className="group flex min-w-0 flex-1 items-center gap-4">
              {p.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.image_url} alt="" loading="lazy" className="h-20 w-28 shrink-0 rounded-lg object-cover sm:h-24 sm:w-36" />
              ) : (
                <span className="h-20 w-28 shrink-0 rounded-lg bg-white/10 sm:h-24 sm:w-36" />
              )}
              <span className="min-w-0">
                {p.category && <span className="block text-[11px] font-extrabold uppercase tracking-wide text-[#f04b68]">{rubrikaLabel(p.category)}</span>}
                <span className="line-clamp-3 text-[15px] font-bold leading-snug text-white group-hover:underline sm:text-lg">{p.title}</span>
              </span>
            </Link>
            <button type="button" onClick={() => remove(p.id)} aria-label="Hiqe nga të ruajturat" title="Hiqe" className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-white/50 hover:bg-white/10 hover:text-white">✕</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
