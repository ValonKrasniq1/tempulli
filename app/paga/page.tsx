import type { Metadata } from "next";
import Link from "next/link";
import EditorialNav from "../../components/EditorialNav";
import Footer from "../../components/Footer";
import SalaryCalculator from "../../components/SalaryCalculator";
import FaqBlock from "../../components/FaqBlock";

export const metadata: Metadata = {
  title: "Kalkulatori i pagës neto – Kosovë dhe Luginë",
  description: "Llogarit pagën neto nga paga bruto në Kosovë (pensioni 5% dhe tatimi 0–10%) dhe në Preshevë, Bujanoc e Medvegjë (Serbi). Falas, menjëherë.",
  alternates: { canonical: "/paga" },
};

export default function Page() {
  return (
    <div className="min-h-screen bg-[#0B0D0F] text-white">
      <EditorialNav />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-5 sm:py-10">
        {/* Pergjigjja direkte per Google dhe AI */}
        <p data-speakable className="mb-6 max-w-3xl rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-[15px] text-white/85">
          Shembull: për pagë bruto <b className="text-white">1.000 €</b> në Kosovë (punëdhënës primar), paga neto është <b className="text-white">884 €</b>: zbriten 50 € pension (5%) dhe 66 € tatim (0% deri 250 €, 8% deri 450 €, 10% mbi 450 €).
        </p>
        <SalaryCalculator />
        <p className="mt-6 text-sm text-white/60">
          Kërkon punë? Shiko <Link href="/pune" className="font-semibold text-[#f04b68] underline">ofertat e punës në Kosovë dhe Luginë</Link>.
        </p>
        <FaqBlock
          className="mt-12"
          items={[
            { q: "Si llogaritet paga neto në Kosovë?", a: "Nga paga bruto zbritet kontributi pensional 5% (Trusti). Pjesa që mbetet tatohet me shkallë progresive: 0% deri në 250 €, 8% nga 250 deri në 450 € dhe 10% mbi 450 € në muaj. Ajo që mbetet pas pensionit dhe tatimit është paga neto." },
            { q: "Sa tatim paguhet te punëdhënësi i dytë në Kosovë?", a: "Te punëdhënësi sekondar tatimi është i sheshtë 10% mbi pagën pas kontributit pensional, pa shkallët 0% dhe 8%." },
            { q: "Si llogaritet paga neto në Preshevë, Bujanoc dhe Medvegjë?", a: "Në Luginë vlejnë ligjet e Serbisë: punëtori paguan 19,9% kontribute (pension, shëndetësi, papunësi) dhe 10% tatim mbi pagën bruto pasi zbritet shuma e patatueshme (34.221 dinarë në 2026). Kalkulatori e kthen rezultatin edhe në euro." },
            { q: "A është kalkulatori i saktë për pagën time?", a: "Kalkulatori përdor rregullat zyrtare të tatimeve dhe kontributeve, por nuk përfshin raste të veçanta si pagesa jashtë orarit, shtesat ose marrëveshjet individuale. Për shumën përfundimtare kontrollo listëpagesën ose pyet kontabilistin." },
          ]}
        />
      </main>
      <Footer />
    </div>
  );
}
