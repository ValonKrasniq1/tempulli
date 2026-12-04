import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kërko lajme",
  description: "Kërko në arkivin e lajmeve të Tempullit.",
  alternates: { canonical: "/search" },
  robots: { index: false, follow: true },
};

import { Suspense } from "react";
import SearchContent from "./SearchContent";

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="p-8">Duke kërkuar...</div>}>
      <SearchContent />
    </Suspense>
  );
}