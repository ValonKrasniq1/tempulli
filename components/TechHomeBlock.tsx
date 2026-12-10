"use client";
/* Rubrika "Tempulli Tech" ne ballinen e Tempulli.info.
   E njejta strukture si rubrikat e tjera te ballines, por me ngjyren e gjelber te Tech-ut.
   Desktop: lajmi kryesor majtas + 3 lajme djathtas. Telefon: lajmi kryesor + lista. */
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";
import TempulliLogo from "./TempulliLogo";

import { EmojiText } from "./LineIcon";
type Post = { id: string; title: string; slug: string; image_url: string | null; created_at: string };

const ago = (d: string) => {
  const m = Math.max(1, Math.round((Date.now() - new Date(d).getTime()) / 60000));
  return m < 60 ? `${m} min më parë` : m < 1440 ? `${Math.round(m / 60)} orë më parë` : `${Math.round(m / 1440)} ditë më parë`;
};

const LINKS = [
  { href: "/teknologji/telefona", label: "📱 Telefonat" },
  { href: "/teknologji/kompjutera", label: "💻 Ndërto PC" },
  { href: "/teknologji/krahaso", label: "⇄ Krahaso" },
  { href: "/teknologji/shop", label: "🛒 Tech Shop" },
  { href: "/teknologji/partneret", label: "🔧 Servise" },
];

export default function TechHomeBlock() {
  const [posts, setPosts] = useState<Post[]>([]);

  useEffect(() => {
    let on = true;
    supabase
      .from("posts")
      .select("id,title,slug,image_url,created_at")
      .eq("status", "published")
      .in("category", ["Tech & Auto", "TEKNOLOGJI"])
      .order("created_at", { ascending: false })
      .limit(4)
      .then(({ data }) => on && setPosts((data as Post[] | null) || []));
    return () => {
      on = false;
    };
  }, []);

  if (!posts.length) return null;
  const [main, ...rest] = posts;

  return (
    <section aria-label="Tempulli Tech" className="tp-th">
      {/* Koka e rubrikes – si "Shpallje", por e gjelber */}
      <div className="tp-th-head mb-5 flex items-center justify-between gap-3 border-b-2 pb-2.5">
        <Link href="/teknologji" className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight" aria-label="Tempulli Tech">
          <TempulliLogo variant="tech" size={22} showName={false} />
          <span className="tp-th-title">Tempulli <span className="tp-th-green">Tech</span></span>
        </Link>
        <Link href="/teknologji" className="tp-th-more shrink-0 text-sm font-semibold">Të gjitha →</Link>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-8">
        {/* Lajmi kryesor */}
        <Link href={`/${main.slug}`} className="group block min-w-0">
          <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-[#0d1411]">
            {main.image_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={main.image_url} alt={main.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
            )}
            <span className="tp-th-badge absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider">Tech</span>
          </div>
          <h3 className="tp-th-title mt-3 text-xl font-extrabold leading-snug sm:text-2xl">{main.title}</h3>
          <p className="tp-th-muted mt-1 text-xs">{ago(main.created_at)}</p>
        </Link>

        {/* 3 lajmet tjera */}
        <ul className="grid content-start">
          {rest.map((p) => (
            <li key={p.id} className="tp-th-line border-t py-3 first:border-t-0 first:pt-0 lg:first:pt-0">
              <Link href={`/${p.slug}`} className="group grid grid-cols-[minmax(0,1fr)_96px] items-start gap-3 sm:grid-cols-[minmax(0,1fr)_120px]">
                <span className="min-w-0">
                  <span className="tp-th-title line-clamp-3 block text-[15px] font-bold leading-snug group-hover:opacity-80">{p.title}</span>
                  <span className="tp-th-muted mt-1 block text-xs">{ago(p.created_at)}</span>
                </span>
                <span className="block aspect-[4/3] overflow-hidden rounded-xl bg-[#0d1411]">
                  {p.image_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.image_url} alt="" loading="lazy" className="h-full w-full object-cover" />
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Sherbimet e Tech-ut */}
      <div className="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className="tp-th-chip shrink-0 rounded-full px-3.5 py-2 text-[13px] font-bold"><EmojiText text={l.label} /></Link>
        ))}
      </div>
    </section>
  );
}
