/* Te gjitha faqet e Tempulli Sport: koka e vet (si Tempulli Tech, me ngjyre blu) dhe footer-i i Tempullit */
import type { Metadata } from "next";
import SportHeader from "../../components/SportHeader";
import Footer from "../../components/Footer";

export const metadata: Metadata = {
  title: { default: "Tempulli Sport", template: "%s | Tempulli Sport" },
  openGraph: { siteName: "Tempulli Sport" },
};

export default function SportLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="tp-t-page tp-sport">
      <SportHeader />
      {children}
      <Footer variant="sport" className="mt-0" />
    </div>
  );
}
