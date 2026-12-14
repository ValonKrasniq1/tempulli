/* Faqja e motit: tempulli.info/moti (?qyteti=Prizren) */
import type { Metadata } from "next";
import EditorialNav from "../../components/EditorialNav";
import Footer from "../../components/Footer";
import MotiPage from "../../components/MotiPage";
import FaqBlock from "../../components/FaqBlock";

export const metadata: Metadata = {
  title: "Moti sot në Prishtinë, Kosovë dhe Luginë – parashikimi 7 ditë",
  description: "Moti tani dhe parashikimi për 24 orë e 7 ditë në Prishtinë, Prizren, Gjilan, Ferizaj, Pejë, Preshevë, Bujanoc e qytete të tjera: temperatura, shiu, era.",
  alternates: { canonical: "/moti" },
};

export default function Page() {
  return (
    <div className="min-h-screen bg-[#0B0D0F] text-white">
      <EditorialNav />
      <MotiPage />
      <div className="mx-auto max-w-5xl px-4 pb-12 sm:px-6">
        <FaqBlock
          items={[
            { q: "Si do të jetë moti sot në Prishtinë?", a: "Temperatura aktuale, si ndjehet, era dhe gjasat për shi dalin në krye të kësaj faqeje dhe përditësohen sa herë e hap faqen." },
            { q: "Ku e shoh motin për Preshevë dhe Bujanoc?", a: "Zgjidh qytetin te butonat lart. Faqja ka Preshevën, Bujanocin dhe qytetet kryesore të Kosovës, Shkupin, Tetovën e Tiranën." },
            { q: "Sa ditë përpara është parashikimi?", a: "Shfaqen 24 orët e ardhshme orë pas ore dhe parashikimi për 7 ditë, me temperaturën maksimale e minimale dhe gjasat për reshje." },
          ]}
        />
      </div>
      <Footer />
    </div>
  );
}
