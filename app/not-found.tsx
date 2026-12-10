import Link from "next/link";
import EditorialNav from "../components/EditorialNav";
import Footer from "../components/Footer";
import ErrorLogger from "../components/ErrorLogger";
import { supabase } from "../lib/supabase";

export const metadata = { title: "Faqja nuk u gjet", robots: { index: false } };

export default async function NotFound() {
  const { data } = await supabase
    .from("posts")
    .select("id,title,slug,category,image_url")
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .limit(6);
  const latest = (data as { id: number; title: string; slug: string; category: string | null; image_url: string | null }[]) || [];

  return (
    <main className="min-h-screen bg-[#0B0D0F] text-white">
      <ErrorLogger kind="404" />
      <EditorialNav />
      <section className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#f04b68]">Gabim 404</p>
        <h1 className="mt-3 text-4xl font-black sm:text-5xl">Kjo faqe nuk u gjet</h1>
        <p className="mt-4 max-w-xl text-lg text-white/70">
          Lajmi mund të jetë hequr ose adresa ka ndryshuar. Provo kërkimin ose lexo lajmet e fundit më poshtë.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/" className="rounded-lg bg-[#D41C3D] px-6 py-3 font-bold text-white">Kthehu në ballinë</Link>
          <Link href="/search" className="rounded-lg border border-white/20 px-6 py-3 font-bold">Kërko lajme</Link>
        </div>

        {latest.length > 0 && (
          <>
            <h2 className="mb-6 mt-16 text-2xl font-bold text-[#f04b68]">Lajmet e fundit</h2>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {latest.map((p) => (
                <Link key={p.id} href={`/${p.slug}`} className="group block">
                  <div className="aspect-[16/10] overflow-hidden rounded-lg bg-[#17284b]">
                    {p.image_url && <img src={p.image_url} alt={p.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />}
                  </div>
                  <p className="mb-2 mt-4 text-xs font-bold uppercase tracking-wider text-[#D41C3D]">{p.category || "Lajme"}</p>
                  <h3 className="text-xl font-bold leading-snug group-hover:text-[#ff647e]">{p.title}</h3>
                </Link>
              ))}
            </div>
          </>
        )}
      </section>
      <Footer />
    </main>
  );
}
