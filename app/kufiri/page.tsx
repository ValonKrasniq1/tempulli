import type { Metadata } from "next";
import Link from "next/link";
import EditorialNav from "../../components/EditorialNav";
import Footer from "../../components/Footer";
import { supabase } from "../../lib/supabase";
import { type Crossing } from "../../lib/border";
import TripCalculator from "../../components/TripCalculator";
import FaqBlock from "../../components/FaqBlock";
import BorderBoard from "../../components/BorderBoard";
import { getMpbBorder } from "../../lib/mpb";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Kufiri sot – pritjet në pikat kufitare",
  description: "Gjendja dhe pritjet në pikat kufitare: Preshevë, Merdare, Dheu i Bardhë, Jarinje, Hani i Elezit, Vërmicë, Horgosh e të tjera – për mërgimtarët dhe udhëtarët.",
  alternates: { canonical: "/kufiri" },
};

export default async function BorderPage() {
  const [mpb, { data: rows }, { data: news }] = await Promise.all([
    getMpbBorder(),
    supabase.from("border_crossings").select("*").order("sort_order"),
    supabase
      .from("posts")
      .select("id,title,slug,image_url,created_at")
      .eq("status", "published")
      .or("title.ilike.%kufiri%,title.ilike.%kufirin%,title.ilike.%kufijt%,title.ilike.%kufitar%,title.ilike.%doganë%,title.ilike.%doganat%,title.ilike.%doganor%,title.ilike.%merdar%,title.ilike.%jarinj%,title.ilike.%hani i elezit%,title.ilike.%vërmic%,title.ilike.%mërgimtar%,title.ilike.%diaspor%")
      .order("created_at", { ascending: false })
      .limit(6),
  ]);
  const crossings = (rows as Crossing[]) || [];
  // Pergjigjja direkte (per lexuesin, Google dhe AI): pika me pritjen me te gjate dhe me te shkurter tani
  const maxMin = (v: string) => Math.max(0, ...((v || "").match(/\d+/g) || ["0"]).map(Number));
  const mpbRows = mpb?.rows || [];
  const ranked = mpbRows.map((r) => ({ name: r.name, w: Math.max(maxMin(r.carIn), maxMin(r.carOut)) })).sort((a, b) => b.w - a.w);
  const borderAnswer = ranked.length
    ? ranked[0].w <= 5
      ? `Pritja në pikat kufitare të Kosovës tani: kudo deri në ${ranked[0].w} minuta – kalim i shpejtë${mpb?.updated ? ` (MPB, ${mpb.updated.slice(11, 16)})` : ""}.`
      : `Pritja në pikat kufitare të Kosovës tani: më e gjata në ${ranked[0].name} (deri në ${ranked[0].w} min), më e shkurtra në ${ranked[ranked.length - 1].name} (deri në ${ranked[ranked.length - 1].w} min)${mpb?.updated ? ` · MPB, ${mpb.updated.slice(11, 16)}` : ""}.`
    : "";
  const latest = (news as { id: number; title: string; slug: string; image_url: string | null; created_at: string }[]) || [];

  return (
    <main className="min-h-screen bg-[#0B0D0F] text-white">
      <EditorialNav />
      <header className="border-b border-white/10">
        <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:py-14">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f04b68]">Për mërgimtarët dhe udhëtarët</p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">Kufiri sot</h1>
          <p className="mt-3 max-w-2xl text-lg text-white/60">
            Kontrollo pritjet në kufi para se të nisesh. Pikat e Kosovës vijnë drejtpërdrejt nga MPB dhe rifreskohen çdo minutë.
          </p>
          {borderAnswer && <p data-speakable className="mt-4 max-w-2xl rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-[15px] text-white/85">{borderAnswer}</p>}
        </div>
      </header>

      <section className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6">
        <BorderBoard initial={{ mpb, crossings, at: new Date().toISOString() }} />
        <div className="mt-12">
          <TripCalculator compact />
          <FaqBlock
            className="mt-12"
            items={[
              { q: "Sa është pritja në kufi sot?", a: "Pritjet aktuale për pikat kufitare të Kosovës (Merdar, Jarinjë, Hani i Elezit, Vërmicë, Kulla, Bërnjak e të tjera) dhe në korridoret e rrugës për Kosovë dalin në krye të kësaj faqeje dhe përditësohen gjatë gjithë ditës." },
              { q: "Nga vijnë të dhënat për pritjet në kufi?", a: "Të dhënat merren nga burimet zyrtare: Policia e Kosovës, HAK (Kroacia), Policia hungareze, AMSS (Serbia) dhe trafiku i Google Maps. Të dhënat më të vjetra se 6 orë nuk shfaqen, që të mos të japin informacion të vjetruar." },
              { q: "Cila është pika kufitare më e shpejtë për të hyrë në Kosovë?", a: "Ndryshon gjatë ditës. Te seksioni \"Më e shpejta tani\" në krye të faqes shfaqet pika me pritjen më të shkurtër për drejtimin që zgjedh: duke ardhur në Kosovë ose duke dalë nga Kosova." },
              { q: "Kur ka më shumë pritje në kufi?", a: "Zakonisht gjatë festave, në fillim dhe në fund të pushimeve verore dhe të fundjavave të gjata, kur mërgimtarët udhëtojnë për në Kosovë ose kthehen. Në këto ditë ia vlen ta kontrollosh faqen para nisjes." },
            ]}
          />
        </div>


        {latest.length > 0 && (
          <>
            <h2 className="mb-6 mt-14 text-2xl font-bold text-[#f04b68]">Lajme për kufirin dhe mërgimtarët</h2>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {latest.map((p) => (
                <Link key={p.id} href={`/${p.slug}`} className="group block">
                  <div className="aspect-[16/10] overflow-hidden rounded-lg bg-[#17284b]">
                    {p.image_url && <img src={p.image_url} alt={p.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />}
                  </div>
                  <h3 className="mt-3 text-lg font-bold leading-snug group-hover:text-[#ff647e]">{p.title}</h3>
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
