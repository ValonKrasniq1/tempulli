"use client";

import EditorialNav from "../../components/EditorialNav";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { RUBRIKAT, rubrikaFilter } from "../../lib/rubrikat";

const EDS: Record<string, { name: string; color: string; slug: string }> = {
  lugina: { name: "Tempulli Lugina", color: "#EA580C", slug: "lugina" },
  tech: { name: "Tempulli Tech", color: "#22a35a", slug: "teknologji" },
  sport: { name: "Tempulli Sport", color: "#2563EB", slug: "sport" },
};
function edFilter(ed: string) {
  const e = EDS[ed];
  const r = e && RUBRIKAT.find((x) => x.slug === e.slug);
  return r ? rubrikaFilter(r) : "";
}
import Footer from "../../components/Footer";
import { supabase } from "../../lib/supabase";

type Post = {
  id: number;
  title: string;
  slug: string;
  category: string;
  content: string;
  status: string;
  image_url?: string | null;
};

export default function SearchPage() {
  const searchParams = useSearchParams();
  const q = searchParams.get("q") || "";
  const ed = EDS[searchParams.get("ed") || ""] ? (searchParams.get("ed") as string) : "";
  const E = ed ? EDS[ed] : null;
  const accent = E?.color || "#d41c3d";
  const titleOnly = searchParams.get("in") === "t";
  const [posts, setPosts] = useState<Post[]>([]);
  const router = useRouter();
  const [term, setTerm] = useState(q);
  const [latest, setLatest] = useState<Post[]>([]);

  useEffect(() => {
    queueMicrotask(() => setTerm(q));
  }, [q]);

  useEffect(() => {
    if (q) return;
    let lq = supabase
      .from("posts")
      .select("id,title,slug,category,content,status,image_url")
      .eq("status", "published");
    if (ed) lq = lq.or(edFilter(ed));
    lq.order("created_at", { ascending: false })
      .limit(6)
      .then(({ data }) => setLatest((data as Post[]) || []));
  }, [q, ed]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const t = term.trim();
    if (t) router.push(`/search?q=${encodeURIComponent(t)}${ed ? `&ed=${ed}` : ""}`);
  }

  useEffect(() => {
    async function searchPosts() {
      if (!q) return;

      // Kerkim sipas fillimit te fjales, pa dallim per ë/e, ç/c dhe mbaresat:
      // "Pejë" gjen "Peja", "Pejës"; "presheve" gjen "Preshevë"; "Pejë" NUK gjen "pije".
      const stem = (w: string) => {
        let x = w.toLowerCase().replace(/[^a-zçë0-9]/g, "");
        if (x.length > 4) x = x.replace(/(ës|es|ët|et|ën|en|ë|e|a|i|s)$/, "");
        else x = x.replace(/[ëea]$/, "");
        x = x.replace(/[cç]/g, "_");
        return x.length >= 5 ? x.replace(/[eë]/g, "_") : x;
      };
      const words = q.split(/\s+/).map(stem).filter((w) => w.length >= 2);
      if (!words.length) return;
      const pat = words.join("%");
      // nga TREND (in=t): vetem titulli dhe hyrja, qe te mos dalin lajme ku fjala permendet rastesisht
      const cols = titleOnly ? ["title", "lead"] : ["title", "lead", "content"];
      const filter = cols.flatMap((c) => [`${c}.ilike.${pat}%`, `${c}.ilike.% ${pat}%`, `${c}.ilike.%-${pat}%`]).join(",");
      // nga TREND: edhe lajmet me ate etikete
      const tagQ = q.trim().replace(/["{},]/g, "");
      const fullFilter = titleOnly && tagQ ? `${filter},tags.cs.{"${tagQ}"}` : filter;
      let sq = supabase
        .from("posts")
        .select("*")
        .eq("status", "published")
        .or(fullFilter);
      if (ed) sq = sq.or(edFilter(ed));
      const { data } = await sq.order("created_at", { ascending: false });

      setPosts((data as Post[]) || []);
    }

    searchPosts();
  }, [q, ed, titleOnly]);

  return (
    <main className="min-h-screen bg-white">
      <EditorialNav />

      <section className="mx-auto max-w-7xl px-4 py-6 md:py-10">
        {E && (
          <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
            <span className="inline-flex items-center gap-2 rounded-full px-3 py-1 font-bold text-white" style={{ background: accent }}>
              Kërko në {E.name}
            </span>
            <Link href={q ? `/search?q=${encodeURIComponent(q)}` : "/search"} className="font-semibold text-gray-500 underline hover:text-black">
              Kërko në gjithë Tempullin
            </Link>
          </div>
        )}
        <form onSubmit={submit} className="mb-6 flex items-center gap-3 rounded-2xl border border-gray-200 px-4 py-3 ">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="shrink-0 text-gray-500"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            autoFocus={!q}
            enterKeyHint="search"
            placeholder={E ? `Kërko në ${E.name}…` : "Kërko lajme, vende, emra…"}
            className="min-w-0 flex-1 bg-transparent text-lg text-black outline-none placeholder:text-gray-400"
          />
          {term && (
            <button type="button" aria-label="Fshij" onClick={() => setTerm("")} className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gray-100 text-gray-600">✕</button>
          )}
          <button type="submit" className="shrink-0 rounded-full px-4 py-2 text-sm font-bold text-white" style={{ background: accent }}>Kërko</button>
        </form>

        {!q ? (
          <div className="max-w-3xl">
            <div>
              {!E && <><p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-gray-500">Rubrikat</p>
              <div className="mb-8 flex flex-wrap gap-2">
                {RUBRIKAT.map((r) => (
                  <Link key={r.slug} href={r.path} className="rounded-full border border-gray-200 px-4 py-2 text-sm font-semibold text-black transition hover:border-[#d41c3d] hover:text-[#d41c3d]">
                    {r.short || r.name}
                  </Link>
                ))}
              </div></>}

              {latest.length > 0 && (
                <>
                  <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-gray-500"><span className="h-2 w-2 rounded-full" style={{ background: accent }} />{E ? `Të fundit te ${E.name}` : "Lajmet e fundit"}</p>
                  <ol className="divide-y divide-gray-100">
                    {latest.map((p, i) => (
                      <li key={p.id}>
                        <Link href={`/${p.slug}`} className="flex items-start gap-4 py-3 hover:opacity-75">
                          <span className="w-6 shrink-0 text-xl font-black" style={{ color: accent }}>{i + 1}</span>
                          <span className="font-semibold leading-snug text-black">{p.title}</span>
                        </Link>
                      </li>
                    ))}
                  </ol>
                </>
              )}
            </div>
          </div>
        ) : (
          <>
        <h1 className="mb-6 border-b pb-3 text-2xl font-bold text-black md:text-3xl">
          Rezultatet për: “{q}”{E && <span className="ml-2 align-middle text-base font-bold" style={{ color: accent }}>· {E.name}</span>}
        </h1>

        {posts.length === 0 ? (
          <p className="text-gray-500">Ende s&apos;ka lajme për “{q}”{E ? ` te ${E.name}` : ""}. Provo një fjalë tjetër ose shiko <Link href="/" className="font-semibold text-[#f04b68] underline">lajmet e fundit</Link>.</p>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {posts.map((post) => (
              <Link href={`/${post.slug}`} key={post.id}>
                <article className="cursor-pointer transition hover:opacity-75">
                  {post.image_url ? (
                    <img
                      src={post.image_url}
                      alt={post.title}
                      className="mb-4 h-48 w-full rounded-lg object-cover"
                    />
                  ) : (
                    <div className="mb-4 h-48 rounded-lg bg-gray-300"></div>
                  )}

                  <p className="mb-2 text-xs font-bold text-[#d41c3d]">
                    {post.category}
                  </p>

                  <h2 className="text-xl font-bold text-black">
                    {post.title}
                  </h2>
                </article>
              </Link>
            ))}
          </div>
        )}
          </>
        )}
      </section>

      <Footer />
    </main>
  );
}