import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import EditorialNav from "../../../components/EditorialNav";
import Footer from "../../../components/Footer";
import { supabase } from "../../../lib/supabase";
import { getProgram } from "../../../lib/programs";
import ProgramEpisodes from "../../../components/ProgramEpisodes";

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
    ...((vids.data as Vid[]) || []).map((v) => ({ key: "v" + v.id, title: v.title, href: v.youtube_url, img: v.thumbnail_url, duration: v.duration, video: true as boolean, at: v.created_at })),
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
          <ProgramEpisodes episodes={episodes} color={p.color} label={p.name} />
        )}
      </div>
      <Footer />
    </main>
  );
}
