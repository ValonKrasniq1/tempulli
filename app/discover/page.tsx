import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Feed – lajm pas lajmi",
  description: "Lexo lajmet e Tempullit një nga një, si në rrjete sociale.",
  alternates: { canonical: "/discover" },
};

import DiscoverDesktopV2 from "../../components/DiscoverDesktopV2";
import MobileDiscoverFeed from "../../components/MobileDiscoverFeed";
import DiscoverFeed from "../../components/DiscoverFeed";

export default function DiscoverPage() {
  return <><MobileDiscoverFeed /><div className="hidden lg:block"><DiscoverDesktopV2 /></div></>;
}
