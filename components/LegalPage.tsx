import Link from "next/link";
import EditorialNav from "./EditorialNav";
import Footer from "./Footer";
import SimpleText, { headingsOf } from "./SimpleText";

/* Faqe teksti me permbajtje anash (privatesia, kushtet). Tekst: "## " nentitull, "- " pika. */
export default function LegalPage({ kicker, title, intro, text, updated }: { kicker: string; title: string; intro: string; text: string; updated: string }) {
  const toc = headingsOf(text);
  return (
    <main className="min-h-screen bg-[#0B0D0F] text-white">
      <EditorialNav />
      <header className="border-b border-white/10">
        <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:py-16">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f04b68]">{kicker}</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-4 max-w-2xl text-lg text-white/60">{intro}</p>
          <p className="mt-3 text-sm text-white/40">Përditësuar më: {updated}</p>
        </div>
      </header>
      <div className="mx-auto grid max-w-[1280px] gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:py-14">
        {toc.length > 0 && (
          <aside className="hidden lg:block">
            <nav className="sticky top-28" aria-label="Përmbajtja">
              <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-white/40">Përmbajtja</p>
              <ol className="space-y-1 border-l border-white/10">
                {toc.map((h, i) => (
                  <li key={h.id}>
                    <a href={`#${h.id}`} className="-ml-px block border-l-2 border-transparent py-1.5 pl-4 text-sm font-semibold text-white/60 transition-colors hover:border-[#D41C3D] hover:text-white">
                      <span className="mr-2 tabular-nums text-white/30">{i + 1}.</span>
                      {h.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>
        )}
        <article className="min-w-0 max-w-3xl">
          <SimpleText text={text} sections />
          <p className="mt-10 text-sm text-white/50">
            Pyetje? <Link href="/rreth-nesh#kontakt" className="font-semibold text-[#f04b68] hover:underline">Na kontaktoni</Link>.
          </p>
        </article>
      </div>
      <Footer />
    </main>
  );
}
