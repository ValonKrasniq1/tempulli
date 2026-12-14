import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import EditorialNav from "../../../components/EditorialNav";
import Footer from "../../../components/Footer";
import { supabase } from "../../../lib/supabase";
import { getProgram } from "../../../lib/programs";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };
type Ep = { id: number; title: string; slug: string; image_url: string | null; lead: string | null; created_at: string };
type Vid = { id: number; title: string; youtube_url: string; thumbnail_url: string | null; duration: string | null };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProgram(slug);
  if (!p) return { title: "Programi nuk u gjet" };
  return {
    title: `${p.name} – Tempulli`,
    description: p.description || `${p.name}${p.host ? ` me ${p.host}` : ""} – program i Tempullit.`,
    alternates: { canonical: `/programet/${p.slug}` },
  };
}

export default async function ProgramPage({ params }: Props) {
  const { slug } = await params;
  const p = await getProgram(slug);
  if (!p) notFound();

  const [posts, vids] = await Promise.all([
    supabase.from("posts").select("id,title,slug,image_url,lead,created_at").eq("program", p.slug).eq("status", "published").order("created_at", { ascending: false }).limit(30),
    supabase.from("video_stories").select("id,title,youtube_url,thumbnail_url,duration").eq("program", p.slug).eq("is_active", true).order("created_at", { ascending: false }).limit(24),
  ]);
  const eps = (posts.data as Ep[]) || [];
  const videos = (vids.data as Vid[]) || [];

  return (
    <main className="min-h-screen bg-[#0B0D0F] text-white">
      <EditorialNav />
      <section className="border-b border-white/10" style={{ background: `linear-gradient(135deg, ${p.color}33, transparent 60%)` }}>
        <div className="mx-auto flex max-w-6xl items-center gap-5 px-5 py-10 lg:py-14">
          {p.logo_url && <img src={p.logo_url} alt="" className="h-20 w-20 shrink-0 rounded-2xl object-cover sm:h-24 sm:w-24" />}
          <div className="min-w-0">
            <Link href="/programet" className="text-sm font-semibold text-white/60 hover:text-white">← Programet</Link>
            <h1 className="mt-1 text-4xl font-black uppercase tracking-tight sm:text-5xl" style={{ color: p.color }}>{p.name}</h1>
            {p.host && <p className="mt-1 text-lg text-white/85">me {p.host}</p>}
            {p.schedule && <p className="mt-1 text-sm font-semibold text-white/55">{p.schedule}</p>}
            {p.description && <p className="mt-3 max-w-2xl text-white/70">{p.description}</p>}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-5 py-10">
        {videos.length > 0 && (
          <section className="mb-12">
            <h2 className="text-2xl font-extrabold">Episodet video</h2>
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {videos.map((v) => (
                <a key={v.id} href={v.youtube_url} target="_blank" rel="noopener noreferrer" className="group">
                  <span className="relative block aspect-[9/16] overflow-hidden rounded-xl bg-white/5">
                    {v.thumbnail_url && <img src={v.thumbnail_url} alt="" className="h-full w-full object-cover transition group-hover:scale-105" />}
                    {v.duration && <span className="absolute bottom-2 right-2 rounded bg-black/70 px-1.5 py-0.5 text-xs font-bold">{v.duration}</span>}
                  </span>
                  <span className="mt-2 block text-sm font-bold leading-snug group-hover:underline">{v.title}</span>
                </a>
              ))}
            </div>
          </section>
        )}

        {eps.length > 0 && (
          <section>
            <h2 className="text-2xl font-extrabold">Lajmet e programit</h2>
            <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {eps.map((e) => (
                <Link key={e.id} href={`/${e.slug}`} className="group">
                  {e.image_url && <img src={e.image_url} alt="" className="aspect-video w-full rounded-xl object-cover" />}
                  <span className="mt-2 block font-bold leading-snug group-hover:underline">{e.title}</span>
                  {e.lead && <span className="mt-1 line-clamp-2 block text-sm text-white/60">{e.lead}</span>}
                </Link>
              ))}
            </div>
          </section>
        )}

        {videos.length === 0 && eps.length === 0 && (
          <p className="rounded-2xl border border-white/10 p-8 text-center text-white/60">Episodet e para vijnë së shpejti.</p>
        )}
      </div>
      <Footer />
    </main>
  );
}
