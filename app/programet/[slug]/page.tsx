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
type Vid = { id: number; title: string; youtube_url: string; thumbnail_url: string | null; duration: string | null; created_at: string };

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
    supabase.from("video_stories").select("id,title,youtube_url,thumbnail_url,duration,created_at").eq("program", p.slug).eq("is_active", true).order("created_at", { ascending: false }).limit(24),
  ]);
  // Videot dhe lajmet bashke, me te rejat para (si "Episodet e fundit" te Euronews)
  const episodes = [
    ...((vids.data as Vid[]) || []).map((v) => ({ key: "v" + v.id, title: v.title, href: v.youtube_url, img: v.thumbnail_url, duration: v.duration, video: true, at: v.created_at })),
    ...((posts.data as Ep[]) || []).map((e) => ({ key: "p" + e.id, title: e.title, href: `/${e.slug}`, img: e.image_url, duration: null as string | null, video: false, at: e.created_at })),
  ].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));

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
        <h2 className="border-l-4 pl-3 text-xl font-black uppercase tracking-tight" style={{ borderColor: p.color }}>Episodet e fundit</h2>
        {episodes.length === 0 ? (
          <p className="mt-6 rounded-2xl border border-white/10 p-8 text-center text-white/60">Episodet e para vijnë së shpejti.</p>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-7 lg:grid-cols-4">
            {episodes.map((e) => {
              const card = (
                <>
                  <span className="relative block aspect-video overflow-hidden rounded-lg bg-white/5">
                    {e.img && <img src={e.img} alt="" loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />}
                    {e.video && (
                      <span className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition group-hover:bg-[#D41C3D]">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" /></svg>
                      </span>
                    )}
                    {e.duration && <span className="absolute bottom-1.5 right-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[11px] font-bold text-white">{e.duration}</span>}
                  </span>
                  <span className="mt-2.5 block text-[13px] font-bold uppercase leading-snug group-hover:underline" style={{ color: p.color }}>{e.title}</span>
                </>
              );
              return e.video ? (
                <a key={e.key} href={e.href} target="_blank" rel="noopener noreferrer" className="group block">{card}</a>
              ) : (
                <Link key={e.key} href={e.href} className="group block">{card}</Link>
              );
            })}
          </div>
        )}
      </div>
      <Footer />
    </main>
  );
}
