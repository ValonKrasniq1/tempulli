import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sport",
  description: "Lajmet më të fundit sportive: futboll, basketboll, Kombëtarja, kampionati i Kosovës dhe sporti botëror.",
  alternates: { canonical: "/sport" },
};

import CategoryPage from "../category/[slug]/page";

export default function SportPage() {
  return <CategoryPage params={Promise.resolve({ slug: "sport" })} />;
}