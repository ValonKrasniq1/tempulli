/* Partneret e Tempulli Tech: servise, mobile shop, dyqane kompjuterësh */
import type { Metadata } from "next";
import Link from "next/link";
import { getPartners, techImage } from "../../../lib/tech";

import LineIcon from "../../../components/LineIcon";
export const metadata: Metadata = {
  title: "Servise telefonash dhe mobile shop në Prishtinë e Kosovë",
  description: "Ku ta rregullosh ose ta blesh telefonin, laptopin apo kompjuterin: servise dhe dyqane teknologjie në Prishtinë, Kosovë dhe Luginë, me adresë, orar dhe kontakt.",
  alternates: { canonical: "/teknologji/partneret" },
};
export const revalidate = 300;

export default async function Page() {
  const partners = await getPartners();
  const cities = [...new Set(partners.map((p) => p.city))];

  return (
    <>
      <main className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
        <section className="tp-t-surface rounded-3xl p-6 sm:p-9">
          <p className="tp-t-accent text-xs font-bold uppercase tracking-[.25em]">Partnerët e Tempulli Tech</p>
          <h1 className="tp-t-title mt-1 text-3xl font-black sm:text-4xl">Servise & dyqane teknologjie</h1>
          <p className="tp-t-text mt-2 max-w-2xl">Ku ta rregullosh telefonin, ku ta blesh laptopin. Bizneset e verifikuara në Prishtinë, Kosovë dhe Luginë.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href="/teknologji/shop" className="tp-t-btn rounded-xl px-5 py-3 font-semibold"><LineIcon name="cart" /> Shiko Tech Shop</Link>
            <Link href="/teknologji/partneret/regjistrohu" className="tp-t-btn2 rounded-xl px-5 py-3 font-semibold">+ Regjistro biznesin falas</Link>
          </div>
        </section>

        {partners.length === 0 ? (
          <div className="tp-t-surface mt-8 rounded-2xl p-8 text-center">
            <p className="tp-t-title text-xl font-extrabold">Ke servis ose mobile shop? Bëhu partneri i parë.</p>
            <p className="tp-t-text mx-auto mt-2 max-w-xl text-sm">
              Profil falas me logon, adresën, orarin, shërbimet dhe deri në 10 produkte në Tech Shop. Lexuesit e Tempulli Tech të gjejnë direkt.
            </p>
            <Link href="/teknologji/partneret/regjistrohu" className="tp-t-btn mt-5 inline-block rounded-xl px-6 py-3 font-bold">Regjistro biznesin</Link>
          </div>
        ) : (
          cities.map((c) => (
            <section key={c} className="mt-10">
              <h2 className="mb-4 text-xl font-extrabold"><LineIcon name="pin" /> {c}</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {partners.filter((p) => p.city === c).map((p) => (
                  <Link key={p.id} href={`/teknologji/partneret/${p.slug}`} className="tp-t-card flex items-center gap-4 rounded-2xl p-4">
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#16a34a] text-lg font-black text-white tp-t-white">
                      {p.logo_path ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={techImage(p.logo_path)} alt={p.name} className="h-full w-full object-cover" />
                      ) : (
                        p.name.slice(0, 2).toUpperCase()
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="tp-t-title block font-extrabold">
                        {p.name} <span className="tp-t-accent">✓</span>
                        {p.featured && <span className="tp-t-chip ml-2 rounded-full px-2 py-0.5 text-[10px]">★ I rekomanduar</span>}
                      </span>
                      <span className="tp-t-muted block text-sm">{p.kind}{p.services ? ` · ${p.services}` : ""}</span>
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          ))
        )}
      </main>
    </>
  );
}
