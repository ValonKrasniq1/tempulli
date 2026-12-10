import type { Metadata } from "next";
import TempulliMarketplace from "../../components/TempulliMarketplace";
import { getListings } from "../../lib/marketplace";
import { jobsEnabled } from "../../lib/features";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  title: "Punë – Oferta pune në Kosovë dhe Luginë të Preshevës",
  description: "Ofertat më të fundit të punës në Kosovë, Preshevë, Bujanoc dhe Medvegjë, me pagë dhe kontakt direkt. Posto falas ofertën tënde të punës në Tempulli.",
  alternates: { canonical: "/pune" },
};
export const revalidate = 300;

export default async function Page() {
  if (!(await jobsEnabled())) notFound();
  const items = await getListings("jobs");
  return <TempulliMarketplace mode="jobs" initialItems={items} />;
}
