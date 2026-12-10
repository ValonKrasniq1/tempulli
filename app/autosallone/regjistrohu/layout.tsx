import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Regjistro autosallonin",
  description: "Regjistro autosallonin tënd në Tempulli: profil me logo, vetura në shitje dhe kontakt direkt me blerësit në Kosovë dhe Luginë.",
  alternates: { canonical: "/autosallone/regjistrohu" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
