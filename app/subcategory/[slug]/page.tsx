import { permanentRedirect } from "next/navigation";

type Props = {
  params: Promise<{ slug: string }>;
};

/* Nenkategorite e vjetra nuk ekzistojne me: cdo adrese e vjeter /subcategory/... dergohet
   pergjithmone (301) te faqja e sakte e re, qe Google mos t'i shohe si dublikata. */
const MAP: Record<string, string> = {
  "lugina-e-presheves": "/lugina",
  kosove: "/kosove",
  shqiperi: "/shqiperia",
  diaspore: "/diaspora",
  rajon: "/rajoni",
  evrope: "/bota",
  bote: "/bota",
  futboll: "/sport",
  basketboll: "/sport",
  "formula-1": "/sport",
  "sporte-te-tjera": "/sport",
  teknologji: "/teknologji",
  telefona: "/teknologji/telefona",
  automjete: "/teknologji/tema/vetura",
  lojera: "/teknologji/tema/lojera",
  kuriozitete: "/magazina",
  "kuriozitete-magazina": "/magazina",
  fakte: "/magazina",
  "te-tjera": "/magazina",
  jete: "/magazina",
  lifestyle: "/magazina",
  fotografi: "/magazina",
  film: "/kulture",
  muzike: "/kulture",
  histori: "/kulture",
  libra: "/kulture",
  financa: "/ekonomi",
  biznes: "/ekonomi",
  shendeti: "/shendeti",
};

export default async function SubcategoryPage({ params }: Props) {
  const { slug } = await params;
  permanentRedirect(MAP[slug.toLowerCase()] || "/lajmet");
}
