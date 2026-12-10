import type { Metadata } from "next";
import CategoryPage from "../category/[slug]/page";

export const metadata: Metadata = {
  title: "Diaspora",
  description: "Lajme për mërgimtarët shqiptarë: Gjermani, Zvicër, Austri e më gjerë – kufiri, udhëtimet, vizat dhe ngjarjet e diasporës.",
  alternates: { canonical: "/diaspora" },
};

/* Lista rifreskohet cdo 60 sekonda, qe lajmet e reja te dalin pa ri-publikim. */
export const revalidate = 60;

export default function DiasporaPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  return <CategoryPage params={Promise.resolve({ slug: "diaspora" })} searchParams={searchParams} />;
}
