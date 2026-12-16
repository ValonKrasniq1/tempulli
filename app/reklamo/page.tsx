import type { Metadata } from "next";
import Link from "next/link";
import EditorialNav from "../../components/EditorialNav";
import Footer from "../../components/Footer";
import { AD_POSITIONS } from "../../lib/adPositions";

export const metadata: Metadata = {
  title: "Reklamo në Tempulli",
  description: "Paketat e reklamimit në portalin Tempulli: banerë, sponsorizime dhe raporte me statistika reale.",
  alternates: { canonical: "/reklamo" },
};

export default function ReklamoPage() {
  // Pozicionet REALE te portalit (te njejtat si te /reklamo/krijo dhe dashboard-i), pa dyfishime
  const TAGS: Record<string, string> = { billboard: "Më i shikuari", hero: "Premium", sidebar: "Në çdo lajm", "sticky-mobile": "Gjithmonë i dukshëm", "weather-sponsor": "Sponsorizim" };
  const packages = AD_POSITIONS.filter((p, i, all) => p.live && all.findIndex((x) => x.key === p.key) === i);

  return (
    <>
    <EditorialNav />
    <main className="min-h-screen bg-white text-black">
      <section className="mx-auto max-w-7xl px-4 py-16">
        <div className="max-w-3xl">
          <p className="mb-3 text-sm font-extrabold uppercase text-[#d41c3d]">
            Tempulli Advertising
          </p>

          <h1 className="text-4xl font-extrabold leading-tight md:text-6xl">
            Reklamo biznesin tënd në Tempulli
          </h1>

          <p className="mt-5 text-lg text-gray-600">
            Arrit audiencë lokale dhe rajonale përmes bannerave, kampanjave dhe
            pozicioneve premium në portalin Tempulli.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/reklamo/krijo"
              className="rounded-xl bg-[#d41c3d] px-6 py-3 font-extrabold text-white"
            >
              Krijo reklamën online
            </Link>

            <Link
              href="/"
              className="rounded-xl border px-6 py-3 font-extrabold"
            >
              Shiko portalin
            </Link>
          </div>
        </div>

        <h2 className="mt-14 text-2xl font-extrabold">Pozicionet e reklamave</h2>
        <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {packages.map((item) => (
            <Link key={item.key} href="/reklamo/krijo" className="flex flex-col rounded-2xl border p-6 shadow-sm transition hover:border-[#d41c3d]">
              {TAGS[item.key] && (
                <span className="self-start rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-[#d41c3d]">{TAGS[item.key]}</span>
              )}
              <h3 className="mt-4 text-xl font-extrabold">{item.title}</h3>
              <p className="mt-2 text-sm text-gray-600">{item.description}</p>
              <p className="mt-3 text-xs font-bold text-gray-500">Fotoja: {item.size}</p>
              <span className="mt-auto pt-4 text-sm font-extrabold text-[#d41c3d]">Rezervo →</span>
            </Link>
          ))}
        </div>

        <div className="mt-14 rounded-2xl bg-gray-50 p-8">
          <h2 className="text-3xl font-extrabold">Pse të reklamoni te Tempulli?</h2>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-xl bg-white p-5">
              <h3 className="font-extrabold">Audiencë lokale</h3>
              <p className="mt-2 text-sm text-gray-600">
                E përshtatshme për biznese në Kosovë, Luginë dhe diasporë.
              </p>
            </div>

            <div className="rounded-xl bg-white p-5">
              <h3 className="font-extrabold">Pozicione premium</h3>
              <p className="mt-2 text-sm text-gray-600">
                Bannerat shfaqen në pjesët më të dukshme të portalit.
              </p>
            </div>

            <div className="rounded-xl bg-white p-5">
              <h3 className="font-extrabold">Fleksibilitet</h3>
              <p className="mt-2 text-sm text-gray-600">
                Reklamat mund të aktivizohen, ndalen dhe ndryshohen shpejt.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
    <Footer className="mt-0" />
    </>
  );
}