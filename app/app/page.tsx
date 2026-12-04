import type { Metadata } from "next";
import EditorialNav from "../../components/EditorialNav";
import Footer from "../../components/Footer";
import InstallApp from "../../components/InstallApp";

export const metadata: Metadata = {
  title: "Shkarko aplikacionin Tempulli",
  description: "Instalo Tempullin në telefon ose kompjuter me një prekje – lajmet e fundit dhe njoftime për lajmet kryesore, pa App Store.",
  alternates: { canonical: "/app" },
  openGraph: { images: [{ url: "/og-default.png", width: 1200, height: 630 }] },
};

export default function AppPage() {
  return (
    <main className="min-h-screen bg-[#0B0D0F] text-white">
      <EditorialNav />
      <InstallApp />
      <Footer />
    </main>
  );
}
