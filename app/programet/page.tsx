import type { Metadata } from "next";
import Link from "next/link";
import EditorialNav from "../../components/EditorialNav";
import Footer from "../../components/Footer";
import { getPrograms } from "../../lib/programs";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Programet – Tempulli",
  description: "Programet e Tempullit: TEMPULLI 60\", Lugina 360°, TEMPULLI Tech dhe TEMPULLI Revista.",
  alternates: { canonical: "/programet" },
};

export default async function ProgrametPage() {
  const programs = await getPrograms();
  return (
    <main className="min-h-screen bg-[#0B0D0F] text-white">
      <EditorialNav />
      <div className="mx-auto max-w-6xl px-5 py-12 lg:py-16">
        <h1 className="text-4xl font-black tracking-tight sm:text-5xl">Programet</h1>
        <p className="mt-2 text-white/60">Formatet e rregullta të Tempullit – video, lajme dhe histori.</p>
        <div className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {programs.map((p) => (
            <Link key={p.slug} href={`/programet/${p.slug}`} className="group flex items-start gap-4 border-l-4 pl-4" style={{ borderColor: p.color }}>
              {p.logo_url && <img src={p.logo_url} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" />}
              <span className="min-w-0">
                <span className="block text-lg font-black uppercase tracking-tight group-hover:underline" style={{ color: p.color }}>{p.name}</span>
                {p.host && <span className="block text-white/80">me {p.host}</span>}
                {p.schedule && <span className="mt-0.5 block text-sm text-white/50">{p.schedule}</span>}
              </span>
            </Link>
          ))}
        </div>
        {programs.length === 0 && <p className="mt-10 text-white/50">Programet do të shfaqen së shpejti.</p>}
      </div>
      <Footer />
    </main>
  );
}
