/* Rubrika Rajoni: adresa e shkurter /rajoni (pa "/category/") */
import CategoryPage, { generateMetadata as categoryMetadata } from "../category/[slug]/page";

export const revalidate = 60;

export function generateMetadata() {
  return categoryMetadata({ params: Promise.resolve({ slug: "rajoni" }) } as Parameters<typeof categoryMetadata>[0]);
}

export default function Page({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  return <CategoryPage params={Promise.resolve({ slug: "rajoni" })} searchParams={searchParams} />;
}
