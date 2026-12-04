import type { Metadata } from "next";
import Link from "next/link";
import EditorialNav from "../../components/EditorialNav";
import Footer from "../../components/Footer";
import SimpleText, { headingsOf } from "../../components/SimpleText";
import { getSiteSettings, DEFAULT_EDITORIAL_POLICY } from "../../lib/siteSettings";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Politika editoriale dhe korrigjimet",
  description: "Si i verifikojmë lajmet, si i korrigjojmë gabimet, pavarësia editoriale dhe rregullat për reklamat në Tempulli.",
  alternates: { canonical: "/politika-editoriale" },
};

export default async function EditorialPolicyPage() {
  const settings = await getSiteSettings();
  const text = settings.editorial_policy.trim() || DEFAULT_EDITORIAL_POLICY;
  const toc = headingsOf(text);

  return (
    <main className="min-h-screen bg-[#0B0D0F] text-white">
      <EditorialNav />

      {/* Koka */}
      <header className="border-b border-white/10">
        <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:py-16">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f04b68]">Standardet e Tempullit</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl">
            Politika editoriale
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-white/60">
            Si i zgjedhim, i verifikojmë dhe i korrigjojmë lajmet – dhe si e ruajmë pavarësinë nga reklamuesit dhe politika.
          </p>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1280px] gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:py-14">
        {/* Permbajtja (desktop) */}
        {toc.length > 0 && (
          <aside className="hidden lg:block">
            <nav className="sticky top-28" aria-label="Përmbajtja">
              <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-white/40">Përmbajtja</p>
              <ol className="space-y-1 border-l border-white/10">
                {toc.map((h, i) => (
                  <li key={h.id}>
                    <a
                      href={`#${h.id}`}
                      className="-ml-px block border-l-2 border-transparent py-1.5 pl-4 text-sm font-semibold text-white/60 transition-colors hover:border-[#D41C3D] hover:text-white"
                    >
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

          <div className="mt-8 flex flex-col gap-4 rounded-2xl bg-[#D41C3D] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
            <div>
              <p className="text-lg font-extrabold" style={{ color: "#fff" }}>Keni vërejtur një gabim?</p>
              <p className="mt-1 text-sm" style={{ color: "rgba(255,255,255,.85)" }}>
                Ose doni të kërkoni të drejtën e përgjigjes – na shkruani dhe ju përgjigjemi sa më shpejt.
              </p>
            </div>
            <Link
              href="/rreth-nesh#kontakt"
              className="shrink-0 rounded-xl px-5 py-3 text-center text-sm font-extrabold" style={{ background: "#fff", color: "#D41C3D" }}
            >
              Na kontaktoni →
            </Link>
          </div>
        </article>
      </div>

      <Footer />
    </main>
  );
}
