import type { Metadata } from "next";
import ClientReport from "./ClientReport";

export const metadata: Metadata = {
  title: "Raport reklamimi | Tempulli",
  robots: { index: false, follow: false },
};

export default async function ClientReportPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <ClientReport token={token} />;
}
