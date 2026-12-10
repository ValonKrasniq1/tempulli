import type { Metadata } from "next";
import AllNewsPage from "../../components/AllNewsPage";

export const metadata: Metadata = {
  title: "Të gjitha lajmet – të fundit sot",
  description: "Të gjitha lajmet e fundit nga Kosova, Lugina e Preshevës, diaspora dhe bota, të renditura sipas kohës, në Tempulli.info.",
  alternates: { canonical: "/lajmet" },
};

export default function LajmetPage() {
  return <AllNewsPage />;
}