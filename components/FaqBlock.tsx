/* Pyetje & pergjigje (AEO): te dukshme per lexuesin + FAQPage JSON-LD per Google dhe asistentet AI.
   Pergjigjet jane te shkurtra dhe te drejtperdrejta, qe te mund te citohen. */
import { jsonLd } from "../lib/site";

export type Faq = { q: string; a: string };

export default function FaqBlock({ items, title = "Pyetje të shpeshta", className = "", tech = false }: { items: Faq[]; title?: string; className?: string; tech?: boolean }) {
  if (!items.length) return null;
  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <section className={className} aria-label={title}>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      <h2 className={tech ? "tp-t-title text-2xl font-black" : "tp-box-title text-2xl font-extrabold"}>{title}</h2>
      <div className="mt-4 grid gap-2">
        {items.map((f) => (
          <details key={f.q} className={`${tech ? "tp-t-card" : "tp-box"} group rounded-2xl p-4 sm:p-5`}>
            <summary className={`${tech ? "tp-t-title" : "tp-box-title"} cursor-pointer list-none font-bold [&::-webkit-details-marker]:hidden`}>
              <span className="flex items-start justify-between gap-3">
                {f.q}
                <span className="shrink-0 transition-transform group-open:rotate-45" aria-hidden="true">+</span>
              </span>
            </summary>
            <p className={`${tech ? "tp-t-text" : "tp-box-text"} mt-2 text-[15px] leading-relaxed`}>{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
