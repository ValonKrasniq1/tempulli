import MarketplaceLanding, { landingMetadata } from "../../../components/MarketplaceLanding";
import { marketEnabled } from "../../../lib/features";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ slug: string }> };
export const revalidate = 300;

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return landingMetadata("market", slug);
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  if (!(await marketEnabled())) notFound();
  return <MarketplaceLanding kind="market" slug={slug} />;
}
