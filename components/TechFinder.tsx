"use client";
/* "Gjej në Tempulli Tech" (si Product Finder): kerkim + butona te shpejte + rrathe kategorish + kartela me nenkategori. */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

const CHIPS: [string, string][] = [
  ["Telefon deri 300 €", "/teknologji/telefona#gjej"],
  ["Bateria më e mirë", "/teknologji/telefona#gjej"],
  ["iPhone apo Samsung?", "/teknologji/tema/krahasime"],
  ["Laptop për studentë", "/teknologji/kompjutera"],
  ["Ndërto PC për lojëra", "/teknologji/kompjutera#pc-builder"],
  ["Mashtrimet me SMS", "/teknologji/tema/mashtrime"],
  ["ChatGPT në shqip", "/teknologji/tema/ai"],
];
const P = "M7 2.5h10a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 20V4A1.5 1.5 0 0 1 7 2.5ZM10.5 18.5h3";
const CIRCLES: [string, string, string][] = [
  ["Telefona", "/teknologji/telefona", P],
  ["Laptopë", "/teknologji/kompjutera", "M4 5.5h16v10H4zM2 18.5h20"],
  ["Ndërto PC", "/teknologji/kompjutera#pc-builder", "M4 4.5h16v11H4zM9 19.5h6M12 15.5v4"],
  ["Krahaso", "/teknologji/krahaso", "M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"],
  ["AI", "/teknologji/tema/ai", "M12 3v3M12 18v3M3 12h3M18 12h3M7 7l2 2M15 15l2 2M17 7l-2 2M9 15l-2 2M12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z"],
  ["Si ta bësh", "/teknologji/tema/si-ta-besh", "M9 11l3 3 8-8M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"],
  ["Mashtrime", "/teknologji/tema/mashtrime", "M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3ZM12 8v5M12 16h.01"],
];
const GROUPS: { title: string; href: string; icon: string; items: [string, string][] }[] = [
  { title: "Telefona", href: "/teknologji/telefona", icon: P, items: [["iPhone", "/teknologji/telefona?marka=Apple#gjej"], ["Samsung", "/teknologji/telefona?marka=Samsung#gjej"], ["Xiaomi", "/teknologji/telefona?marka=Xiaomi#gjej"], ["Gjej telefonin", "/teknologji/telefona#gjej"]] },
  { title: "Kompjutera", href: "/teknologji/kompjutera", icon: "M4 5.5h16v10H4zM2 18.5h20", items: [["Laptopë", "/teknologji/kompjutera"], ["Ndërto PC-në", "/teknologji/kompjutera#pc-builder"]] },
  { title: "Cilin ta blej?", href: "/teknologji/krahaso", icon: "M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7", items: [["Testet tona", "/teknologji/tema/recensione"], ["Ky apo ai? – krahasime", "/teknologji/tema/krahasime"], ["Krahaso telefonat vetë", "/teknologji/krahaso"]] },
  { title: "Ndihmë", href: "/teknologji/tema/si-ta-besh", icon: "M9 11l3 3 8-8M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9", items: [["Si ta bësh", "/teknologji/tema/si-ta-besh"], ["Mashtrime online", "/teknologji/tema/mashtrime"], ["AI në shqip", "/teknologji/tema/ai"]] },
];

function Ico({ d, size = 26 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export default function TechFinder({ full = false }: { full?: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <section aria-label="Gjej në Tempulli Tech" className="relative overflow-hidden rounded-3xl p-5 sm:p-7" style={{ background: "#0f3d26", color: "#fff" }}>
      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full border border-white/10" aria-hidden="true" />
      <p className="text-xs font-extrabold uppercase tracking-[0.18em]" style={{ color: "#4ade80" }}>Tempulli Tech</p>
      <h2 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">Gjej çka të duhet</h2>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}&ed=tech`);
        }}
        className="mt-4 flex items-center gap-2 rounded-2xl p-1.5 pl-4" style={{ background: "#fff" }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="P.sh. telefon me kamerë të mirë deri 400 €…" aria-label="Kërko në Tempulli Tech" className="min-w-0 flex-1 py-2 text-[15px] outline-none" style={{ background: "transparent", color: "#111" }} />
        <button type="submit" aria-label="Kërko" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" style={{ background: "#34c47e", color: "#06180e" }}>→</button>
      </form>

      <div className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 py-1 [scrollbar-width:none]">
        {CHIPS.map(([t, h]) => (
          <Link key={t} href={h} className="shrink-0 rounded-full border border-white/30 px-3 py-1 text-[13px] font-bold transition hover:border-[#4ade80] hover:text-[#4ade80]">{t}</Link>
        ))}
      </div>

      <div className="-mx-1 mt-4 flex gap-3 overflow-x-auto px-1 pb-1 pt-1 [scrollbar-width:none] sm:gap-5">
        {CIRCLES.map(([t, h, d]) => (
          <Link key={t} href={h} className="group flex w-[70px] shrink-0 flex-col items-center gap-1.5 text-center sm:w-[80px]">
            <span className="flex h-14 w-14 items-center justify-center rounded-full ring-2 ring-transparent transition group-hover:ring-[#4ade80] sm:h-16 sm:w-16" style={{ background: "#fff", color: "#0f3d26" }}><Ico d={d} size={26} /></span>
            <span className="text-[13px] font-bold">{t}</span>
          </Link>
        ))}
      </div>

      {full && (
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {GROUPS.map((g) => (
            <div key={g.title} className="rounded-2xl border border-white/15 bg-white/5 p-4">
              <Link href={g.href} className="flex items-center gap-3 border-b border-white/15 pb-3 font-extrabold">
                <span className="flex h-9 w-9 items-center justify-center rounded-full" style={{ background: "#fff", color: "#0f3d26" }}><Ico d={g.icon} size={18} /></span>
                {g.title}
              </Link>
              <ul className="mt-3 grid gap-2 text-sm font-semibold text-white/85">
                {g.items.map(([t, h]) => (
                  <li key={t}><Link href={h} className="hover:text-[#4ade80]">{t}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
