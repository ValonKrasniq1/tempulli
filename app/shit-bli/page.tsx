import type { Metadata } from "next";
import TempulliMarketplace from "../../components/TempulliMarketplace";
import { getListings } from "../../lib/marketplace";
import { marketEnabled } from "../../lib/features";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  title: "Shit–Bli – Shpallje në Kosovë dhe Luginë të Preshevës",
  description: "Bli dhe shit vetura, banesa, telefona e më shumë në Kosovë, Preshevë, Bujanoc dhe Medvegjë. Shpallje të miratuara me foto, çmim dhe kontakt me WhatsApp/Viber.",
  alternates: { canonical: "/shit-bli" },
};
export const revalidate = 300;

// Shpalljet ngarkohen ne server, qe Google t'i shohe
export default async function Page() {
  if (!(await marketEnabled())) notFound();
  const items = await getListings("market");
  return <TempulliMarketplace mode="market" initialItems={items} />;
}
