import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lajme nga Kosova",
  description: "Lajmet e fundit nga Kosova: politikë, ekonomi, drejtësi, siguri dhe jetë e përditshme – në Tempulli.",
  alternates: { canonical: "/kosove" },
};

import CategoryPage from "../category/[slug]/page";

export default function KosovePage() {
  return <CategoryPage params={Promise.resolve({ slug: "kosova" })} />;
}