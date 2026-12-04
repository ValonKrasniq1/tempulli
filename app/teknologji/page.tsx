import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Teknologji",
  description: "TEMPULLI Tech: lajme teknologjie, AI, smartphone, lojëra, makina dhe internet – në shqip.",
  alternates: { canonical: "/teknologji" },
};

import MobileDiscoverFeed from "../../components/MobileDiscoverFeed";
import DiscoverFeed from "../../components/DiscoverFeed";

export default function TeknologjiPage() {
  return <><MobileDiscoverFeed brand="tech" /><div className="hidden lg:block"><DiscoverFeed brand="tech" /></div></>;
}

