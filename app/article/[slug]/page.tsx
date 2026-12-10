import { permanentRedirect } from "next/navigation";

/* Adresa e vjeter /article/<lajmi> → /<lajmi> (301, qe Google ta kaloje vleren te adresa e re) */
export default async function OldArticle({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  permanentRedirect(`/${encodeURIComponent(slug)}`);
}
