import type { Metadata } from "next";
import EditorialNav from "../../components/EditorialNav";
import Footer from "../../components/Footer";
import ShengenCalculator from "../../components/ShengenCalculator";
import FaqBlock from "../../components/FaqBlock";
import { absoluteUrl, jsonLd } from "../../lib/site";

export const metadata: Metadata = {
  title: "Kalkulatori Shengen 90/180 – sa ditë të kanë mbetur",
  description: "Llogarit falas sa ditë ke përdorur dhe sa të kanë mbetur në zonën Shengen sipas rregullës 90 ditë në 180. Për pasaportat e Kosovës, Shqipërisë dhe Luginës.",
  alternates: { canonical: "/shengen" },
};

export default function Page() {
  return (
    <div className="min-h-screen bg-[#0B0D0F] text-white">
      <EditorialNav />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name: "Kalkulatori Shengen 90/180",
        url: absoluteUrl("/shengen"),
        applicationCategory: "TravelApplication",
        operatingSystem: "Any",
        inLanguage: "sq",
        offers: { "@type": "Offer", price: 0, priceCurrency: "EUR" },
      })} />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-5 sm:py-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f04b68]">Për udhëtarët dhe diasporën</p>
        <h1 className="mt-2 text-3xl font-black sm:text-4xl">Kalkulatori Shengen 90/180</h1>
        <p className="mt-3 max-w-2xl text-white/70">
          Në zonën Shengen mund të qëndrosh <b className="text-white">deri në 90 ditë brenda çdo periudhe 180-ditore</b>. Shëno udhëtimet dhe shiko menjëherë sa ditë të kanë mbetur dhe deri kur mund të qëndrosh.
        </p>
        <div className="mt-7"><ShengenCalculator /></div>
        <FaqBlock
          className="mt-12"
          items={[
            { q: "Çka do të thotë rregulla 90/180?", a: "Në çdo periudhë prej 180 ditësh (duke numëruar prapa nga dita e sotme) mund të qëndrosh gjithsej deri në 90 ditë në zonën Shengen. Ditët nuk duhet të jenë rresht – numërohen të gjitha bashkë." },
            { q: "A numërohet dita e hyrjes dhe e daljes?", a: "Po. Edhe dita kur hyn edhe dita kur del numërohen si ditë qëndrimi, edhe nëse ke qenë vetëm disa orë." },
            { q: "Kur lirohen ditët?", a: "Çdo ditë, periudha 180-ditore lëviz përpara një ditë. Ditët e udhëtimeve që janë më të vjetra se 180 ditë nuk numërohen më, kështu që lirohen gradualisht." },
            { q: "A vlen kjo për shtetasit e Kosovës?", a: "Po. Me pasaportë të Kosovës udhëtohet pa vizë në zonën Shengen për qëndrime të shkurtra, sipas rregullës 90 ditë në 180. E njëjta rregull vlen edhe për pasaportat e Shqipërisë, Serbisë dhe Maqedonisë së Veriut." },
            { q: "Çka ndodh nëse i kaloj 90 ditët?", a: "Qëndrimi mbi 90 ditë konsiderohet qëndrim i paligjshëm dhe mund të sjellë gjobë, regjistrim në sistem ose ndalim hyrjeje. Llogaritja këtu është orientuese – vendimin në kufi e merr policia kufitare." },
          ]}
        />
      </main>
      <Footer />
    </div>
  );
}
