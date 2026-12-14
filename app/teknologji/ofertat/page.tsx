/* Tempulli Tech – Ofertat: zbritjet nga dyqanet partnere (çmimi i vjetër > çmimi i ri) */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { supabase } from "../../../lib/supabase";
import { TECH_SHOW } from "../../../lib/techFlags";
import DealFinder from "../../../components/DealFinder";
import type { TechProduct } from "../../../lib/tech";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Ofertat tech – zbritje për telefona, laptopë dhe aksesorë në Kosovë",
  description: "Ofertat e javës nga dyqanet e teknologjisë në Kosovë: telefona, laptopë dhe aksesorë me zbritje, të zgjedhura nga Tempulli Tech.",
  alternates: { canonical: "/teknologji/ofertat" },
};

/* Oferte aktive: ka cmim, cmimi i vjeter eshte me i madh dhe afati s'ka kaluar */
function isActiveDeal(d: TechProduct, now = Date.now()) {
  return d.price !== null && (d.old_price || 0) > (d.price || 0) && (!d.deal_until || Date.parse(d.deal_until) > now);
}

export default async function Page() {
  if (!TECH_SHOW.ofertat) notFound();
  const { data } = await supabase
    .from("tech_products")
    .select("*, tech_partners(name,slug,city,phone,whatsapp)")
    .eq("status", "active")
    .not("old_price", "is", null)
    .order("featured", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(300);
  const deals = ((data as TechProduct[] | null) || []).filter(isActiveDeal);
  return (
    <main className="mx-auto max-w-[1320px] px-4 pb-16 pt-8 sm:px-6">
      <p className="tp-t-kicker">Tempulli Tech</p>
      <h1 className="tp-t-mega tp-t-title mt-1 text-4xl sm:text-5xl">Ofertat e javës</h1>
      <p className="tp-t-text mt-2">Zbritje reale nga dyqanet e teknologjisë në Kosovë, të kontrolluara nga Tempulli.</p>
      <div className="mt-8">
        {deals.length ? <DealFinder deals={deals} /> : <p className="tp-t-surface rounded-2xl p-6 text-center">Ende s’ka oferta aktive. Kthehu së shpejti.</p>}
      </div>
    </main>
  );
}
