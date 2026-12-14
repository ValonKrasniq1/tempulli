/* tempulli.info/ig – "link në bio" për Instagram: lajmet e fundit me foto, që lexuesi e gjen menjëherë lajmin që pa në Instagram */
import type { Metadata } from "next";
import Link from "next/link";
import TempulliLogo from "../../components/TempulliLogo";
import LineIcon from "../../components/LineIcon";
import { supabase } from "../../lib/supabase";

export const revalidate = 120;

export const metadata: Metadata = {
  title: "Lajmet e fundit nga Instagram",
  description: "Lajmet e fundit të Tempullit – linku nga Instagram.",
  alternates: { canonical: "/ig" },
  robots: { index: false, follow: true },
};

type Post = { id: number; title: string; slug: string; image_url: string | null; created_at: string };

const QUICK: { href: string; label: string; icon: "car" | "zap" | "briefcase" | "plane" | "calendar" | "flame" }[] = [
  { href: "/kufiri", label: "Kufiri live", icon: "car" },
  { href: "/rryma", label: "Rryma sot", icon: "zap" },
  { href: "/nafta", label: "Nafta sot", icon: "flame" },
  { href: "/pune", label: "Punë", icon: "briefcase" },
  { href: "/shengen", label: "Shengen 90/180", icon: "plane" },
  { href: "/evente", label: "Eventet", icon: "calendar" },
];

export default async function Page() {
  const { data } = await supabase
    .from("posts")
    .select("id,title,slug,image_url,created_at")
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .limit(30);
  const posts = (data as Post[] | null) || [];
  const utm = "?utm_source=instagram&utm_medium=bio";

  return (
    <main className="min-h-screen bg-[#0B0D0F] text-white">
      <div className="mx-auto max-w-2xl px-4 py-8">
        <div className="flex flex-col items-center text-center">
          <Link href={`/${utm}`} className="text-[30px]"><TempulliLogo size={40} /></Link>
          <p className="mt-2 text-sm text-white/60">Lajmet e fundit · Kosovë · Luginë · Diaspora</p>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-2">
          {QUICK.map((q) => (
            <Link key={q.href} href={`${q.href}${utm}`} className="tp-box flex flex-col items-center gap-1.5 rounded-xl px-2 py-3 text-center text-[12px] font-bold">
              <LineIcon name={q.icon} size={20} className="text-[#f04b68]" />
              <span className="tp-box-title">{q.label}</span>
            </Link>
          ))}
        </div>

        <h1 className="mb-3 mt-8 text-lg font-extrabold">Lajmet e fundit</h1>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {posts.map((p) => (
            <Link key={p.id} href={`/${p.slug}${utm}`} className="group block">
              <div className="aspect-[4/5] overflow-hidden rounded-xl bg-[#17191d]">
                {p.image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.image_url} alt={p.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                )}
              </div>
              <p className="mt-1.5 line-clamp-3 text-[13px] font-bold leading-snug group-hover:text-[#ff647e]">{p.title}</p>
            </Link>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-2 text-sm font-bold">
          <a href="https://www.instagram.com/tempulli.info/" target="_blank" rel="noopener noreferrer" className="rounded-full border border-white/15 px-4 py-2">@tempulli.info</a>
          <a href="https://www.instagram.com/tempullitech/" target="_blank" rel="noopener noreferrer" className="rounded-full border border-[#22c55e]/40 px-4 py-2 text-[#4ade80]">@tempullitech</a>
          <a href="https://www.instagram.com/tempullivideo/" target="_blank" rel="noopener noreferrer" className="rounded-full border border-[#D41C3D]/50 px-4 py-2 text-[#f04b68]">@tempullivideo</a>
          <a href="https://www.instagram.com/tempullilugina/" target="_blank" rel="noopener noreferrer" className="rounded-full border border-[#EA580C]/50 px-4 py-2 text-[#fb923c]">@tempullilugina</a>
        </div>
      </div>
    </main>
  );
}
