/* Lista e autosalloneve: /autosallone */
import type { Metadata } from "next";
import Link from "next/link";
import EditorialNav from "../../components/EditorialNav";
import Footer from "../../components/Footer";
import { supabase } from "../../lib/supabase";
import { CITIES, getDealers, listingImage, regionOfCity } from "../../lib/marketplace";

import LineIcon from "../../components/LineIcon";
export const metadata: Metadata = {
  title: "Autosallone në Kosovë dhe Luginë të Preshevës",
  description: "Të gjitha autosallonet në Preshevë, Bujanoc, Medvegjë, Gjilan, Prishtinë e më gjerë, me veturat në shitje, adresën, orarin dhe kontaktin.",
  alternates: { canonical: "/autosallone" },
};
export const revalidate = 300;

export default async function Page() {
  const dealers = await getDealers();
  const { data: counts } = await supabase.from("marketplace_listings").select("dealer_id").eq("status", "approved").not("dealer_id", "is", null);
  const n = new Map<string, number>();
  for (const r of (counts as { dealer_id: string }[] | null) || []) n.set(r.dealer_id, (n.get(r.dealer_id) || 0) + 1);

  const groups = [
    { label: "Lugina e Preshevës", list: dealers.filter((d) => regionOfCity(d.city) === "lugina") },
    { label: "Kosovë", list: dealers.filter((d) => regionOfCity(d.city) === "kosove") },
  ];

  return (
    <div className="min-h-screen bg-[#0B0D0F] text-white">
      <EditorialNav />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-5 sm:py-10">
        <section className="tp-mk-hero rounded-3xl p-6 sm:p-9">
          <p className="text-xs font-bold uppercase tracking-[.25em] text-[#F46B83]">Tempulli Shit–Bli</p>
          <h1 className="tp-mk-title mt-1 text-3xl font-black sm:text-4xl">Autosallonet</h1>
          <p className="tp-mk-text mt-2 max-w-2xl">Gjej autosallonin pranë teje dhe shiko të gjitha veturat e tij në një vend.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href="/shit-bli/vetura" className="rounded-xl bg-[#D41C3D] px-5 py-3 font-semibold text-white">Shiko të gjitha veturat</Link>
            <Link href="/autosallone/regjistrohu" className="tp-box-btn2 rounded-xl px-5 py-3 font-semibold">+ Regjistro autosallonin falas</Link>
          </div>
        </section>

        {dealers.length === 0 ? (
          <div className="tp-box mt-8 rounded-2xl p-8 text-center">
            <p className="tp-box-title text-xl font-extrabold">Ke autosallon? Bëhu i pari në Tempulli.</p>
            <p className="tp-box-text mx-auto mt-2 max-w-xl text-sm">
              Profil falas me logon, adresën, orarin dhe të gjitha veturat e tua. Veturat dalin edhe brenda portalit të lajmeve dhe në Google.
            </p>
            <Link href="/autosallone/regjistrohu" className="mt-5 inline-block rounded-xl bg-[#D41C3D] px-6 py-3 font-bold text-white">Regjistro autosallonin</Link>
          </div>
        ) : (
          groups.map((g) =>
            g.list.length ? (
              <section key={g.label} className="mt-10">
                <h2 className="mb-4 text-xl font-extrabold">{g.label}</h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {g.list.map((d) => (
                    <Link key={d.id} href={`/autosallone/${d.slug}`} className="tp-mk-card flex items-center gap-4 rounded-2xl p-4">
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#24303f] text-lg font-black">
                        {d.logo_path ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={listingImage(d.logo_path)} alt={d.name} className="h-full w-full object-cover" />
                        ) : (
                          d.name.slice(0, 2).toUpperCase()
                        )}
                      </span>
                      <span>
                        <span className="block font-extrabold">{d.name} <span className="text-[#97C459]">✓</span></span>
                        <span className="block text-sm text-white/55"><LineIcon name="pin" /> {d.city} · {n.get(d.id) || 0} vetura</span>
                      </span>
                    </Link>
                  ))}
                </div>
              </section>
            ) : null
          )
        )}

        <p className="mt-12 text-sm text-white/50">
          Qytetet: {[...CITIES.lugina, ...CITIES.kosove.slice(0, 6)].join(" · ")} e të tjera.
        </p>
      </main>
      <Footer />
    </div>
  );
}
