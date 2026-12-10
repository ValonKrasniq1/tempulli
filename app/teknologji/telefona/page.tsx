/* Telefonat: specifikat ne shqip, krahasimi dhe ku ta blesh (logjika e GSMArena) */
import type { Metadata } from "next";
import DeviceCard from "../../../components/DeviceCard";
import Link from "next/link";
import PhoneFinder from "../../../components/PhoneFinder";
import { deviceName, featuredPhones, getDevices } from "../../../lib/tech";

export const metadata: Metadata = {
  title: "Telefonat – Specifikat dhe krahasimi në shqip",
  description: "Specifikat e telefonave në shqip: ekrani, procesori, kamera, bateria. Gjej telefonin sipas buxhetit dhe krahasoji krah për krah.",
  alternates: { canonical: "/teknologji/telefona" },
};
export const revalidate = 300;

export default async function Page({ searchParams }: { searchParams: Promise<{ marka?: string }> }) {
  const { marka } = await searchParams;
  const devices = await getDevices(500, "telefon");
  const newest = featuredPhones(devices);
  const brands = [...new Set(devices.map((d) => d.brand))].map((b) => ({ b, n: devices.filter((d) => d.brand === b).length }));

  return (
    <main className="mx-auto max-w-[1280px] px-4 pb-16 pt-8 sm:px-6">
      <p className="tp-t-kicker">Tempulli Tech</p>
      <h1 className="tp-t-mega tp-t-title mt-2 text-5xl sm:text-6xl">Telefonat</h1>
      <p className="tp-t-text mt-3 max-w-2xl text-lg">Para se ta blesh telefonin, shiko çka ka brenda, krahasoje me të tjerët dhe gjej ku shitet.</p>

      {/* Si funksionon */}
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {[
          ["1", "Zgjidh telefonin", "Shiko ekranin, kamerën, baterinë dhe procesorin, të shpjeguara në shqip."],
          ["2", "Krahasoje", "Vendos 2 ose 3 telefona krah për krah dhe shiko kush fiton."],
          ["3", "Gjej ku ta blesh", "Dyqanet partnere në Kosovë dhe serviset pranë teje."],
        ].map(([n, t, d]) => (
          <div key={n} className="tp-t-card flex gap-3 rounded-2xl p-4">
            <span className="tp-t-btn flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-black">{n}</span>
            <div>
              <p className="tp-t-title font-extrabold">{t}</p>
              <p className="tp-t-muted mt-0.5 text-sm">{d}</p>
            </div>
          </div>
        ))}
      </div>

      {devices.length === 0 ? (
        <p className="tp-t-text mt-10">Databaza po mbushet. Kthehu së shpejti.</p>
      ) : (
        <>
          <section className="mt-12">
            <div className="flex items-end justify-between gap-3">
              <h2 className="tp-t-title text-2xl font-black">Flagship-et më të reja</h2>
              <Link href="/teknologji/krahaso" className="tp-t-neon shrink-0 whitespace-nowrap text-sm font-bold">⇄ Krahaso →</Link>
            </div>
            <div className="-mx-4 mt-4 flex gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0 lg:grid-cols-6">
              {newest.map((d) => (
                <DeviceCard key={d.id} d={d} className="w-[46%] shrink-0 sm:w-auto" />
              ))}
            </div>
          </section>

          <section className="mt-12">
            <h2 className="tp-t-title text-2xl font-black">Markat</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {brands.map(({ b, n }) => (
                <Link key={b} href={`/teknologji/telefona?marka=${encodeURIComponent(b)}#gjej`} className="tp-t-card rounded-xl px-4 py-2.5 text-sm font-extrabold">
                  <span className="tp-t-title">{b}</span> <span className="tp-t-muted">{n}</span>
                </Link>
              ))}
            </div>
          </section>

          <section id="gjej" className="mt-12 scroll-mt-32">
            <h2 className="tp-t-title text-2xl font-black">Gjej telefonin sipas nevojës</h2>
            <p className="tp-t-muted mb-5 mt-1 text-sm">Filtro sipas buxhetit, RAM-it dhe baterisë.</p>
            <PhoneFinder key={marka || ""} devices={devices} initialBrand={marka || ""} />
          </section>
        </>
      )}
    </main>
  );
}
