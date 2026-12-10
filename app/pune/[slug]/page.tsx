import MarketplaceLanding, { landingMetadata } from "../../../components/MarketplaceLanding";
import { jobsEnabled } from "../../../lib/features";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ slug: string }> };
export const revalidate = 300;

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return landingMetadata("jobs", slug);
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  if (!(await jobsEnabled())) notFound();
  return <MarketplaceLanding kind="jobs" slug={slug} />;
}
