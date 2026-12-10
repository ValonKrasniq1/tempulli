import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bëhu partner – servis apo mobile shop",
  description: "Regjistro servisin ose mobile shop-in tënd në Tempulli Tech dhe shto deri në 10 produkte falas në Tech Shop.",
  alternates: { canonical: "/teknologji/partneret/regjistrohu" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
