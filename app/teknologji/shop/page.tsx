/* Tempulli Tech Shop: produktet e partnereve, porosi me WhatsApp / telefon */
import type { Metadata } from "next";
import Link from "next/link";
import TechShopBrowser from "../../../components/TechShopBrowser";
import { getProducts } from "../../../lib/tech";

import LineIcon from "../../../components/LineIcon";
export const metadata: Metadata = {
  title: "Tech Shop – Telefona, laptopë dhe aksesorë në Kosovë",
  description: "Telefona, laptopë, aksesorë dhe gaming nga dyqanet partnere në Prishtinë, Kosovë dhe Luginë. Të rinj, të përdorur dhe të rinovuar, me porosi direkt në WhatsApp.",
  alternates: { canonical: "/teknologji/shop" },
};
export const revalidate = 300;

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const items = await getProducts(300);
  return (
    <>
      <main className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
        <section className="tp-t-surface rounded-3xl p-6 sm:p-9">
          <p className="tp-t-accent text-xs font-bold uppercase tracking-[.25em]">Tempulli Tech</p>
          <h1 className="tp-t-title mt-1 text-3xl font-black sm:text-4xl"><LineIcon name="cart" /> Tech Shop</h1>
          <p className="tp-t-text mt-2 max-w-2xl">Telefona, laptopë dhe aksesorë nga dyqanet partnere. Zgjidh produktin dhe porosite direkt te dyqani në WhatsApp ose me telefon.</p>
          <Link href="/teknologji/partneret/regjistrohu" className="tp-t-btn2 mt-5 inline-block rounded-xl px-5 py-3 text-sm font-semibold">Ke dyqan? Shit këtu falas →</Link>
        </section>
        <div className="mt-8">
          {items.length === 0 ? (
            <div className="tp-t-surface rounded-2xl p-8 text-center">
              <p className="tp-t-title text-xl font-extrabold">Shopi po hapet.</p>
              <p className="tp-t-text mx-auto mt-2 max-w-xl text-sm">Dyqanet e para po regjistrohen. Nëse ke mobile shop ose dyqan teknologjie, publiko deri në 10 produkte falas.</p>
              <Link href="/teknologji/partneret/regjistrohu" className="tp-t-btn mt-5 inline-block rounded-xl px-6 py-3 font-bold">Bëhu partner</Link>
            </div>
          ) : (
            <TechShopBrowser items={items} initialQ={q || ""} />
          )}
        </div>
      </main>
    </>
  );
}
