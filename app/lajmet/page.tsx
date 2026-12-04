import type { Metadata } from "next";
import AllNewsPage from "../../components/AllNewsPage";

export const metadata: Metadata = {
  title: "Të gjitha lajmet | TEMPULLI",
  description: "Lajmet e fundit nga Kosova dhe bota, në pamje klasike.",
};

export default function LajmetPage() {
  return <AllNewsPage />;
}