import type { Metadata } from "next";
import EditorialNav from "../../components/EditorialNav";
import Footer from "../../components/Footer";
import FaqBlock from "../../components/FaqBlock";
import LineIcon from "../../components/LineIcon";
import NaftaSotPartner from "../../components/NaftaSotPartner";
import { euro, getServices, updatedLabel } from "../../lib/services";
import { feedDateLabel, getNaftaFeed, NAFTASOT_CREDIT_URL } from "../../lib/naftasot";
import { absoluteUrl, jsonLd } from "../../lib/site";

/* Faqja rindertohet çdo 60 s; feed-i i NaftaSot ruhet ne cache 10 min (lib/naftasot.ts). */
export const revalidate = 60;

export const metadata: Metadata = {
  title: "Çmimi i naftës sot në Kosovë – dizel, benzinë, gaz",
  description: "Sa kushton nafta sot në Kosovë: mesatarja e sotme e dizelit, benzinës dhe gazit (LPG) për litër, sipas NaftaSot.",
  alternates: { canonical: "/nafta" },
};

const eur = (n: number) => `${n.toFixed(2).replace(".", ",")} €`;

export default async function Page() {
  // "NaftaSot automatik" (on/off te dashboard-i). Kur eshte ndezur dhe feed-i punon, nafta_source = "NaftaSot".
  const s = await getServices();
  const feed = s.nafta_source ? await getNaftaFeed() : null;

  // Pa feed: vetem cmimet qe i vendos redaksia me dore (me daten e tyre), kurre numra te vjeter te NaftaSot.
  const manual =
    !feed && !s.nafta_source
      ? ([
          ["Dizel", s.nafta_dizel],
          ["Benzinë", s.nafta_benzine],
          ["Gaz (LPG)", s.nafta_gaz],
        ] as [string, string][]).filter(([, v]) => euro(v))
      : [];

  const updated = feed ? feedDateLabel(feed.date) : "";
  const dz = feed?.fuels.find((f) => f.key === "diesel");
  const pb = feed?.fuels.find((f) => f.key === "petrol");
  const answer = feed
    ? `Mesatarja e sotme e çmimeve të naftës në Kosovë${dz ? `: dizeli ${eur(dz.avg)}` : ""}${pb ? `${dz ? "," : ":"} benzina ${eur(pb.avg)}` : ""} për litër (përditësuar ${updated}), sipas NaftaSot.`
    : manual.length
      ? `Çmimi i naftës në Kosovë: ${manual.map(([n, v]) => `${n.toLowerCase()} ${euro(v)}`).join(", ")} për litër${s.nafta_updated ? ` (përditësuar ${updatedLabel(s.nafta_updated)})` : ""}, sipas ${s.nafta_src_name || "MINT"}.`
      : "Mesataret e çmimeve të naftës nuk janë të disponueshme për momentin. Provo përsëri pas pak minutash.";

  return (
    <div className="min-h-screen bg-[#0B0D0F] text-white">
      <EditorialNav />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
        "@context": "https://schema.org", "@type": "WebPage", url: absoluteUrl("/nafta"), name: "Çmimi i naftës sot në Kosovë", inLanguage: "sq",
        ...(feed?.date ? { dateModified: feed.date } : {}), speakable: { "@type": "SpeakableSpecification", cssSelector: ["[data-speakable]"] },
      })} />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-5 sm:py-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f04b68]">Shërbime</p>
        <h1 className="mt-2 text-3xl font-black sm:text-4xl">Nafta sot</h1>
        <p data-speakable className="mt-3 text-lg text-white/80">{answer}</p>

        {feed && (
          <section aria-label="Mesataret e sotme në Kosovë">
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {feed.fuels.map((f) => (
                <div key={f.key || f.name} className="tp-box rounded-2xl p-5">
                  <p className="tp-box-text flex items-center gap-2 text-sm font-bold"><LineIcon name="flame" className="text-[#f04b68]" /> {f.name}</p>
                  <p className="tp-box-title mt-2 text-4xl font-black tabular-nums">{eur(f.avg)}</p>
                  <p className="tp-box-text mt-1 text-xs">mesatarja e sotme për litër</p>
                </div>
              ))}
            </div>
            <p className="tp-box-text mt-4 text-sm">
              Mesataret në Kosovë · Përditësuar {updated} · Burimi:{" "}
              <a href={NAFTASOT_CREDIT_URL} target="_blank" rel="noopener" className="font-bold underline">NaftaSot</a>
            </p>
          </section>
        )}

        {!feed && manual.length > 0 && (
          <section aria-label="Çmimet e naftës">
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {manual.map(([name, v]) => (
                <div key={name} className="tp-box rounded-2xl p-5">
                  <p className="tp-box-text flex items-center gap-2 text-sm font-bold"><LineIcon name="flame" className="text-[#f04b68]" /> {name}</p>
                  <p className="tp-box-title mt-2 text-4xl font-black tabular-nums">{euro(v)}</p>
                  <p className="tp-box-text mt-1 text-xs">për litër</p>
                </div>
              ))}
            </div>
            {(s.nafta_note || s.nafta_updated) && (
              <p className="tp-box-text mt-4 text-sm">{[s.nafta_note, s.nafta_updated ? `Përditësuar: ${updatedLabel(s.nafta_updated)}` : ""].filter(Boolean).join(" · ")}</p>
            )}
            <p className="tp-box-text mt-1 text-sm">
              Burimi:{" "}
              {s.nafta_src_link ? <a href={s.nafta_src_link} target="_blank" rel="noopener" className="underline">{s.nafta_src_name || "MINT"}</a> : s.nafta_src_name || "MINT"}
            </p>
          </section>
        )}

        <p className="mt-2 text-xs text-white/40">Çmimet janë mesatare orientuese; në pompa të ndryshme mund të ndryshojnë pak.</p>
        {feed && <NaftaSotPartner />}

        <FaqBlock
          className="mt-12"
          items={[
            { q: "Sa kushton nafta sot në Kosovë?", a: answer },
            { q: "Pse ndryshojnë çmimet e naftës?", a: "Çmimet ndikohen nga çmimi i naftës në tregjet botërore, kursi i dollarit, akciza, TVSH-ja dhe kostot e transportit." },
            { q: "A janë çmimet të njëjta në çdo pompë?", a: "Jo. Çdo kompani i cakton çmimet vetë, kështu që mund të ketë dallime të vogla mes pompave dhe qyteteve. Këtu shfaqet vetëm mesatarja e sotme për Kosovën." },
          ]}
        />
      </main>
      <Footer />
    </div>
  );
}
