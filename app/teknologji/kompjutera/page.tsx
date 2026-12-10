/* Kompjutera & laptopë: laptopët (krahaso), PC Builder, "Ku ta blej" (Kosovë, Evropë, Amerikë), lajmet */
import type { Metadata } from "next";
import DeviceCard from "../../../components/DeviceCard";
import Link from "next/link";
import PcBuilder from "../../../components/PcBuilder";
import PartSearch from "../../../components/PartSearch";
import { supabase } from "../../../lib/supabase";
import { deviceName, getDevices, topicBySlug } from "../../../lib/tech";

import LineIcon from "../../../components/LineIcon";
export const metadata: Metadata = {
  title: "Kompjutera & laptopë – Krahaso, ndërto PC, gjej pjesët",
  description: "Krahaso laptopët, ndërto PC-në tënde me kontroll të përputhshmërisë dhe gjej pjesët në dyqanet e Kosovës, Evropës dhe Amerikës. Në shqip.",
  alternates: { canonical: "/teknologji/kompjutera" },
};
export const revalidate = 300;

export default async function Page() {
  const t = topicBySlug("kompjutera")!;
  const or = t.words.flatMap((w) => [`title.ilike.%${w}%`]).join(",");
  const [laptops, { data: news }] = await Promise.all([
    getDevices(24, "laptop"),
    supabase.from("posts").select("id,title,slug,image_url,created_at").eq("status", "published").in("category", ["Tech & Auto", "TEKNOLOGJI"]).or(or).order("created_at", { ascending: false }).limit(6),
  ]);
  const posts = (news as { id: string; title: string; slug: string; image_url: string | null }[] | null) || [];

  return (
    <main className="mx-auto max-w-[1320px] px-4 pb-16 pt-8 sm:px-6">
      <p className="tp-t-kicker">Tempulli Tech</p>
      <h1 className="tp-t-mega tp-t-title mt-2 text-5xl sm:text-7xl">Kompjutera & laptopë</h1>
      <p className="tp-t-text mt-3 max-w-2xl">Krahaso laptopët, ndërto PC-në tënde dhe gjej pjesët me çmimin më të mirë: në Kosovë, në Evropë ose në Amerikë.</p>
      <div className="mt-5 flex flex-wrap gap-2">
        <a href="#pc-builder" className="tp-t-btn rounded-full px-5 py-3 font-bold"><LineIcon name="wrench" /> Ndërto PC</a>
        <a href="#laptopet" className="tp-t-btn2 rounded-full px-5 py-3 font-bold"><LineIcon name="laptop" /> Laptopët</a>
        <a href="#ku-ta-blej" className="tp-t-btn2 rounded-full px-5 py-3 font-bold"><LineIcon name="search" /> Ku ta blej</a>
      </div>

      <section className="mt-12">
        <PcBuilder />
      </section>

      <section id="laptopet" className="mt-14 scroll-mt-28">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="tp-t-mega tp-t-title text-4xl sm:text-5xl">Laptopët</h2>
          {laptops.length >= 2 && (
            <Link href={`/teknologji/krahaso?a=${laptops[0].slug}&b=${laptops[1].slug}`} className="tp-t-btn rounded-full px-4 py-2 text-sm font-bold">⇄ Krahaso laptopët</Link>
          )}
        </div>
        {laptops.length === 0 ? (
          <p className="tp-t-text mt-4">Databaza e laptopëve po mbushet. Ndërkohë përdor kërkimin më poshtë për të gjetur laptopin në dyqane.</p>
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {laptops.map((d) => (
              <DeviceCard key={d.id} d={{ ...d, kind: "laptop" }} />
            ))}
          </div>
        )}
      </section>

      <section id="ku-ta-blej" className="mt-14 scroll-mt-28">
        <PartSearch />
      </section>

      {posts.length > 0 && (
        <section className="mt-14">
          <h2 className="tp-t-mega tp-t-title text-4xl">Lajme për kompjutera</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <Link key={p.id} href={`/${p.slug}`} className="group block">
                <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-black/20">
                  {p.image_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.image_url} alt={p.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  )}
                </div>
                <h3 className="tp-t-title mt-3 text-lg font-extrabold leading-snug">{p.title}</h3>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
