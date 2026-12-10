import type { Metadata } from "next";
import EditorialNav from "../../../components/EditorialNav";
import Footer from "../../../components/Footer";
import EventSubmitForm from "../../../components/EventSubmitForm";

export const metadata: Metadata = {
  title: "Propozo një event",
  description: "Shpall falas eventin tënd në Kosovë ose Luginë në kalendarin e Tempullit: konferenca, koncerte, punëtori, festivale.",
  alternates: { canonical: "/evente/propozo" },
};

export default function Page() {
  return (
    <main className="min-h-screen bg-[#0B0D0F] text-white">
      <EditorialNav />
      <section className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-14">
        <h1 className="text-3xl font-black sm:text-4xl">Propozo një event</h1>
        <p className="mt-2 text-white/60">Falas. Eventi del te kalendari pasi ta shohë redaksia, zakonisht brenda ditës.</p>
        <EventSubmitForm />
      </section>
      <Footer />
    </main>
  );
}
