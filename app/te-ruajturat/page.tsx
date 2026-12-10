import type { Metadata } from "next";
import EditorialNav from "../../components/EditorialNav";
import Footer from "../../components/Footer";
import SavedList from "../../components/SavedList";

export const metadata: Metadata = {
  title: "Lajmet e ruajtura",
  description: "Lajmet që i ke ruajtur për t'i lexuar më vonë në Tempulli.info.",
  alternates: { canonical: "/te-ruajturat" },
  robots: { index: false, follow: true },
};

export default function SavedPage() {
  return (
    <main className="min-h-screen bg-[#0B0D0F] text-white">
      <EditorialNav />
      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <h1 className="mb-2 text-3xl font-black sm:text-4xl">Lajmet e ruajtura</h1>
        <p className="mb-8 text-white/60">Lajmet që i ruajte për t&apos;i lexuar më vonë.</p>
        <SavedList />
      </section>
      <Footer />
    </main>
  );
}
