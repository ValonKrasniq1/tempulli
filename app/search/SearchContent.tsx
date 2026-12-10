"use client";

import EditorialNav from "../../components/EditorialNav";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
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
  const [posts, setPosts] = useState<Post[]>([]);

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
      const cols = ["title", "lead", "content"];
      const filter = cols.flatMap((c) => [`${c}.ilike.${pat}%`, `${c}.ilike.% ${pat}%`, `${c}.ilike.%-${pat}%`]).join(",");
      const { data } = await supabase
        .from("posts")
        .select("*")
        .eq("status", "published")
        .or(filter)
        .order("created_at", { ascending: false });

      setPosts((data as Post[]) || []);
    }

    searchPosts();
  }, [q]);

  return (
    <main className="min-h-screen bg-white">
      <EditorialNav />

      <section className="mx-auto max-w-7xl px-4 py-12">
        <h1 className="mb-8 border-b pb-4 text-4xl font-bold text-black">
          Rezultatet për: {q}
        </h1>

        {posts.length === 0 ? (
          <p className="text-gray-500">Ende s&apos;ka lajme për “{q}”. Provo një fjalë tjetër ose shiko <a href="/" className="font-semibold text-[#f04b68] underline">lajmet e fundit</a>.</p>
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
      </section>

      <Footer />
    </main>
  );
}