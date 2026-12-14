import type { Metadata } from "next";
import AdOrderForm from "../../../components/advertising/AdOrderForm";

export const metadata: Metadata = {
  title: "Krijo reklamën tënde · Tempulli",
  description: "Zgjidh pozicionin, ngarko banerin dhe merr faturën menjëherë. Pagesa me transfertë bankare.",
  alternates: { canonical: "/reklamo/krijo" },
};

export default function KrijoReklamePage() {
  return <AdOrderForm />;
}
