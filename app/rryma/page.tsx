import type { Metadata } from "next";
import EditorialNav from "../../components/EditorialNav";
import Footer from "../../components/Footer";
import FaqBlock from "../../components/FaqBlock";
import LineIcon from "../../components/LineIcon";
import { getServices, updatedLabel } from "../../lib/services";
import { absoluteUrl, jsonLd } from "../../lib/site";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Ndërprerjet e rrymës sot në Kosovë – orari",
  description: "Rryma sot: a ka ndërprerje të planifikuara të energjisë në Kosovë, në cilat zona dhe në çfarë orari. Përditësohet çdo ditë nga Tempulli.",
  alternates: { canonical: "/rryma" },
};

export default async function Page() {
  const s = await getServices();
  const ok = !s.rryma_status || /pa ndërprerje|pa nderprerje/i.test(s.rryma_status);
  const lines = s.rryma_text.split("\n").map((l) => l.trim()).filter(Boolean);
  const answer = s.rryma_status
    ? `Rryma sot në Kosovë: ${s.rryma_status}${s.rryma_updated ? ` (përditësuar ${updatedLabel(s.rryma_updated)})` : ""}.`
    : "Informacioni për ndërprerjet e rrymës sot do të publikohet së shpejti.";

  return (
    <div className="min-h-screen bg-[#0B0D0F] text-white">
      <EditorialNav />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
        "@context": "https://schema.org", "@type": "WebPage", url: absoluteUrl("/rryma"), name: "Ndërprerjet e rrymës sot në Kosovë", inLanguage: "sq",
        ...(s.rryma_updated ? { dateModified: s.rryma_updated } : {}), speakable: { "@type": "SpeakableSpecification", cssSelector: ["[data-speakable]"] },
      })} />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-5 sm:py-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f04b68]">Shërbime</p>
        <h1 className="mt-2 text-3xl font-black sm:text-4xl">Rryma sot</h1>
        {/* Pergjigjja direkte – per lexuesin, Google dhe AI */}
        <p data-speakable className="mt-3 text-lg text-white/80">{answer}</p>

        <div className="tp-box mt-6 rounded-2xl p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ background: ok ? "rgba(34,197,94,.14)" : "rgba(245,158,11,.16)", color: ok ? "#22c55e" : "#f59e0b" }}>
              <LineIcon name="zap" size={22} />
            </span>
            <div>
              <p className="tp-box-title text-xl font-extrabold">{s.rryma_status || "Pa informacion ende"}</p>
              {s.rryma_updated && <p className="tp-box-text text-sm">Përditësuar: {updatedLabel(s.rryma_updated)}</p>}
            </div>
          </div>
          {lines.length > 0 && (
            <ul className="mt-5 grid gap-2">
              {lines.map((l, i) => (
                <li key={i} className="flex items-start gap-2 rounded-xl bg-white/5 px-4 py-3 text-[15px]">
                  <LineIcon name="clock" className="mt-0.5 text-[#f04b68]" />
                  <span className="tp-box-title">{l}</span>
                </li>
              ))}
            </ul>
          )}
          {s.rryma_link && (
            <a href={s.rryma_link} target="_blank" rel="noopener noreferrer nofollow" className="tp-box-btn2 mt-5 inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold">
              <LineIcon name="link" /> Burimi zyrtar
            </a>
          )}
        </div>

        <FaqBlock
          className="mt-12"
          items={[
            { q: "Ku i shoh ndërprerjet e planifikuara të rrymës në Kosovë?", a: "Tempulli i përmbledh çdo ditë në këtë faqe, me zonat dhe orarin. Burimi zyrtar është kompania e furnizimit me energji (KEDS), e cila i shpall ndërprerjet e planifikuara për mirëmbajtje." },
            { q: "Pse ndërpritet rryma e planifikuar?", a: "Zakonisht për punime mirëmbajtjeje, zëvendësim të kabllove ose transformatorëve dhe kyçje të reja në rrjet. Këto ndërprerje njoftohen paraprakisht dhe zgjasin disa orë." },
            { q: "Çka të bëj nëse më ndërpritet rryma pa njoftim?", a: "Lajmëroje defektin te qendra e thirrjeve e operatorit të energjisë dhe kontrollo nëse ndërprerja prek edhe fqinjët. Ndërprerjet e paplanifikuara nuk shfaqen gjithmonë në listat e orarit." },
          ]}
        />
      </main>
      <Footer />
    </div>
  );
}
