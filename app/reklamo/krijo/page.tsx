import type { Metadata } from "next";
import Link from "next/link";
import AdOrderForm from "../../../components/advertising/AdOrderForm";
import EditorialNav from "../../../components/EditorialNav";
import Footer from "../../../components/Footer";

export const metadata: Metadata = {
  title: "Krijo reklamën tënde · Tempulli",
  description: "Zgjidh pozicionin, ngarko banerin dhe merr faturën menjëherë. Pagesa me transfertë bankare.",
  alternates: { canonical: "/reklamo/krijo" },
};

export default function KrijoReklamePage() {
  return (
    <>
      <EditorialNav />
      <div className="mx-auto max-w-4xl px-4 pt-6">
        <Link href="/reklamo" className="text-sm font-semibold text-[#d41c3d]">← Paketat e reklamimit</Link>
      </div>
      <AdOrderForm />
      <Footer />
    </>
  );
}
