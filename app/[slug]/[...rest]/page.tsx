import { notFound } from "next/navigation";
import { resolveUnknownPath } from "../../../lib/resolvePath";

/* Adresat me disa pjese (p.sh. /2019/05/titulli-i-vjeter, /tag/x) – ridrejtohen te faqja e duhur ose 404 */
export const dynamic = "force-dynamic";

export default async function CatchAll({ params }: { params: Promise<{ slug: string; rest: string[] }> }) {
  const { slug, rest } = await params;
  await resolveUnknownPath([slug, ...(rest || [])]);
  notFound();
}
