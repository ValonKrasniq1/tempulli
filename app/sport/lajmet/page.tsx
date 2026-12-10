/* Te gjitha lajmet sportive, me faqe (?faqe=2) */
import type { Metadata } from "next";
import Link from "next/link";
import SportList from "../../../components/SportList";
import { getSportPosts } from "../../../lib/sport";

export const revalidate = 60;
const PER = 24;
type Props = { searchParams: Promise<{ faqe?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const n = Math.max(1, Number((await searchParams).faqe) || 1);
  return {
    title: n > 1 ? `Lajmet sportive – faqja ${n}` : "Të gjitha lajmet sportive",
    description: "Të gjitha lajmet sportive të Tempullit: futboll, Kombëtarja, Superliga, basketboll dhe sporti botëror.",
    alternates: { canonical: n > 1 ? `/sport/lajmet?faqe=${n}` : "/sport/lajmet" },
  };
}

export default async function Page({ searchParams }: Props) {
  const n = Math.max(1, Number((await searchParams).faqe) || 1);
  const posts = await getSportPosts(PER + 1, (n - 1) * PER);
  const hasNext = posts.length > PER;
  return (
    <main className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
      <h1 className="tp-t-title text-3xl font-black sm:text-4xl">Lajmet sportive{n > 1 ? ` · faqja ${n}` : ""}</h1>
      <div className="mt-7">
        {posts.length ? <SportList posts={posts.slice(0, PER)} /> : <p className="tp-t-text">S&apos;ka më lajme.</p>}
      </div>
      <div className="mt-10 flex justify-center gap-3">
        {n > 1 && <Link href={n === 2 ? "/sport/lajmet" : `/sport/lajmet?faqe=${n - 1}`} className="tp-t-btn2 rounded-full px-5 py-2.5 font-bold">← Më të rejat</Link>}
        {hasNext && <Link href={`/sport/lajmet?faqe=${n + 1}`} className="tp-t-btn rounded-full px-5 py-2.5 font-bold">Më të vjetrat →</Link>}
      </div>
    </main>
  );
}
