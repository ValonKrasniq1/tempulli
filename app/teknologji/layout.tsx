/* Te gjitha faqet e Tempulli Tech kane koken e vet (stil The Verge) dhe footer-in e Tempullit */
import type { Metadata } from "next";
import TechHeader from "../../components/TechHeader";
import TrendingBar from "../../components/TrendingBar";
import Footer from "../../components/Footer";

export const metadata: Metadata = {
  title: { default: "Tempulli Tech", template: "%s | Tempulli Tech" },
  openGraph: { siteName: "Tempulli Tech" },
};

export default function TechLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="tp-t-page">
      <TechHeader />
      <TrendingBar />
      {children}
      <Footer variant="tech" className="mt-0" />
    </div>
  );
}
