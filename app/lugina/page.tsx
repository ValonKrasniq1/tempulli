import type { Metadata } from "next";
import Link from "next/link";
import EditorialNav from "../../components/EditorialNav";
import Footer from "../../components/Footer";
import { supabase } from "../../lib/supabase";
import TempulliLogo from "../../components/TempulliLogo";
import { SITE_URL, absoluteUrl, jsonLd } from "../../lib/site";

export const metadata: Metadata = {
  title: "Tempulli Lugina – Lajme nga Presheva, Bujanoci dhe Medvegja",
  description: "Tempulli Lugina: lajmet e fundit nga Lugina e Preshevës – Preshevë, Bujanoc, Medvegjë. Politikë, komunitet, ngjarje dhe zhvillime lokale, çdo ditë.",
  openGraph: { siteName: "Tempulli Lugina" },
  alternates: { canonical: "/lugina" },
};

/* Lista rifreskohet cdo 60 sekonda, qe lajmet e reja te dalin pa ri-publikim. */
export const revalidate = 60;

type Post = {
  id: number;
  title: string;
  slug: string;
  category: string | null;
  subcategory: string | null;
  image_url: string | null;
  lead: string | null;
  created_at: string | null;
};

/* Nje lajm i perket Lugines kur ne kategori, titull ose hyrje permend
   Luginen, Preshevën, Bujanocin ose Medvegjën (pa dallim shkronjash). */
const WORDS = ["lugin", "preshev", "bujano", "medveg"];
const FILTER = WORDS.flatMap((w) => [
  `title.ilike.%${w}%`,
  `lead.ilike.%${w}%`,
  `category.ilike.%${w}%`,
  `subcategory.ilike.%${w}%`,
]).join(",");

export default async function LuginaPage() {
  const { data, error } = await supabase
    .from("posts")
    .select("id,title,slug,category,subcategory,image_url,lead,created_at")
    .eq("status", "published")
    .or(FILTER)
    .order("created_at", { ascending: false })
    .limit(36);

  // pa dyfishime (i njejti slug i ruajtur dy here)
  const seen = new Set<string>();
  const posts = ((data as Post[]) || []).filter((p) => (seen.has(p.slug) ? false : (seen.add(p.slug), true)));
  const [lead, ...rest] = posts;

  return (
    <main className="min-h-screen bg-[#0B0D0F] text-white">
      <EditorialNav />

      <section className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6">
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              "@id": `${SITE_URL}/lugina#org`,
              name: "Tempulli Lugina",
              url: absoluteUrl("/lugina"),
              description: "Lajme nga Lugina e Preshevës: Preshevë, Bujanoc dhe Medvegjë.",
              parentOrganization: { "@id": `${SITE_URL}/#organization` },
              sameAs: ["https://www.instagram.com/tempullilugina/"],
              areaServed: ["Preshevë", "Bujanoc", "Medvegjë"],
            },
            {
              "@type": "CollectionPage",
              url: absoluteUrl("/lugina"),
              name: "Tempulli Lugina – Lajme nga Lugina e Preshevës",
              inLanguage: "sq",
              isPartOf: { "@id": `${SITE_URL}/#website` },
              mainEntity: { "@type": "ItemList", itemListElement: posts.slice(0, 20).map((p, i) => ({ "@type": "ListItem", position: i + 1, url: absoluteUrl(`/${p.slug}`), name: p.title })) },
            },
          ],
        })} />
        <div className="mb-8 border-b-2 border-[#EA580C] pb-5">
          <div className="text-[30px] sm:text-[38px]"><TempulliLogo variant="lugina" size={40} /></div>
          <h1 className="mt-4 text-3xl font-black sm:text-4xl">Lajme nga Lugina e Preshevës</h1>
          <p className="mt-2 flex flex-wrap items-center gap-2 text-white/60">
            <span>Preshevë · Bujanoc · Medvegjë</span>
            <a href="https://www.instagram.com/tempullilugina/" target="_blank" rel="noopener noreferrer" className="rounded-full border border-[#EA580C]/50 px-3 py-0.5 text-sm font-bold text-[#fb923c] hover:bg-[#EA580C]/10">@tempullilugina</a>
          </p>
        </div>

        {error ? (
          <p className="py-12 text-red-400">Gabim gjatë ngarkimit të lajmeve.</p>
        ) : !lead ? (
          <p className="py-12 text-white/60">Nuk ka ende lajme nga Lugina.</p>
        ) : (
          <>
            {/* Lajmi i fundit nga Lugina, i madh */}
            <Link href={`/${lead.slug}`} className="group mb-12 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-center">
              <div className="aspect-[16/10] overflow-hidden rounded-lg bg-[#17284b]">
                {lead.image_url ? (
                  <img src={lead.image_url} alt={lead.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                ) : (
                  <div className="flex h-full items-center justify-center text-lg font-bold text-white/30">TEMPULLI</div>
                )}
              </div>
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#fb923c]">{lead.subcategory || lead.category || "Lugina"}</p>
                <h2 className="text-3xl font-extrabold leading-tight sm:text-4xl group-hover:text-[#fdba74]">{lead.title}</h2>
                {lead.lead && <p className="mt-4 line-clamp-4 text-lg leading-relaxed text-white/70">{lead.lead}</p>}
                {lead.created_at && <p className="mt-4 text-xs text-white/40">{new Date(lead.created_at).toLocaleDateString("sq-AL")}</p>}
              </div>
            </Link>

            {rest.length > 0 && (
              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((post) => (
                  <Link href={`/${post.slug}`} key={post.id} className="group block">
                    <article>
                      <div className="aspect-[16/10] overflow-hidden rounded-lg bg-[#17284b]">
                        {post.image_url ? (
                          <img src={post.image_url} alt={post.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                        ) : (
                          <div className="flex h-full items-center justify-center text-lg font-bold text-white/30">TEMPULLI</div>
                        )}
                      </div>
                      <p className="mb-2 mt-4 text-xs font-bold uppercase tracking-wider text-[#fb923c]">{post.subcategory || post.category || "Lugina"}</p>
                      <h3 className="text-xl font-bold leading-snug group-hover:text-[#fdba74]">{post.title}</h3>
                      {post.created_at && <p className="mt-3 text-xs text-white/40">{new Date(post.created_at).toLocaleDateString("sq-AL")}</p>}
                    </article>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
      </section>

      <Footer />
    </main>
  );
}
