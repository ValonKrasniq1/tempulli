import type { Metadata } from "next";
import EditorialNav from "../../components/EditorialNav";
import Footer from "../../components/Footer";
import TripCalculator from "../../components/TripCalculator";
import FaqBlock from "../../components/FaqBlock";

export const metadata: Metadata = {
  title: "Sa kushton rruga për në Kosovë? Kalkulatori",
  description: "Llogarit distancën, kohën dhe koston e karburantit nga Gjermania, Austria, Zvicra e më gjerë deri në Prishtinë ose Preshevë, me vinjetat dhe pagesat e rrugës.",
  alternates: { canonical: "/rruga" },
};

export default function Page() {
  return (
    <div className="min-h-screen bg-[#0B0D0F] text-white">
      <EditorialNav />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-5 sm:py-10">
        <TripCalculator />
        <FaqBlock
          className="mt-12"
          items={[
            { q: "Si llogaritet kostoja e rrugës për në Kosovë?", a: "Kostoja e karburantit = distanca në kilometra × harxhimi i veturës (litra për 100 km) ÷ 100 × çmimi i litrit. Distanca dhe koha llogariten sipas rrugës më të shpejtë me veturë. Kësaj i shtohen vinjetat dhe pagesat e autostradave në shtetet ku kalon." },
            { q: "Cilat shtete kërkojnë vinjetë ose pagesë autostrade në rrugë për Kosovë?", a: "Varet nga rruga: zakonisht Austria, Sllovenia, Hungaria dhe Zvicra kërkojnë vinjetë, kurse Kroacia, Serbia, Italia dhe Franca kanë pagesë sipas kilometrave në autostradë. Kalkulatori tregon shtetet në rrugën tënde dhe lidhjet zyrtare për t'i blerë." },
            { q: "Sa kilometra janë nga Gjermania deri në Prishtinë?", a: "Varet nga qyteti: nga Mynihu janë rreth 1.310 km (rreth 14 orë e gjysmë vozitje), nga Shtutgarti rreth 1.550 km dhe nga Dyseldorfi rreth 1.880 km me veturë. Zgjidh qytetin te kalkulatori për distancën dhe kohën e saktë." },
            { q: "A përfshihet pritja në kufi te koha e udhëtimit?", a: "Jo. Koha e llogaritur është vetëm koha e vozitjes. Pritjet aktuale në pikat kufitare i sheh te faqja Kufiri sot." },
          ]}
        />
      </main>
      <Footer />
    </div>
  );
}
