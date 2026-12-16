"use client";
/* Navigimi poshte ne telefon (si aplikacion), per secilin edicion me ngjyren e vet.
   Nuk del ne lajm (ai ka shiritin e vet), ne admin dhe ne desktop. */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/* Te gjitha sherbimet e edicioneve – dalin kur e mban shtypur ose e terheq lart shiritin */
const ALL: { name: string; color: string; links: [string, string][] }[] = [
  { name: "Tempulli", color: "#D41C3D", links: [["Lajmet", "/lajmet"], ["Të ruajturat", "/te-ruajturat"], ["Dërgo lajm", "/rreth-nesh#kontakt"], ["Kufiri live", "/kufiri"], ["Moti", "/moti"], ["Nafta sot", "/nafta"], ["Video", "/video"], ["Punë", "/pune"], ["Shit-Bli", "/shit-bli"], ["Paga neto", "/paga"]] },
  { name: "Lugina", color: "#EA580C", links: [["Lajmet e Luginës", "/lugina"], ["Kufiri", "/kufiri"], ["Moti", "/moti"]] },
  { name: "Tech", color: "#22a35a", links: [["Tech", "/teknologji"], ["Telefona", "/teknologji/telefona"], ["Krahaso", "/teknologji/krahaso"], ["Si ta bësh", "/teknologji/si-ta-besh"], ["Mashtrime", "/teknologji/mashtrime"]] },
  { name: "Sport", color: "#2563EB", links: [["Sport", "/sport"], ["Lajmet", "/sport/lajmet"], ["Rezultatet", "/sport#rezultatet"]] },
];

type Item = { label: string; href: string; d: string };
const I = {
  home: "M3 11 12 4l9 7M5 10v10h5v-6h4v6h5V10",
  news: "M5 4h14v16H5zM8 8h8M8 12h8M8 16h5",
  saved: "M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z",
  search: "M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14ZM20 20l-4-4",
  car: "M5 16h14M6 16l1.5-5h9L18 16M7 19.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM17 19.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
  phone: "M8 3h8a1.5 1.5 0 0 1 1.5 1.5v15A1.5 1.5 0 0 1 16 21H8a1.5 1.5 0 0 1-1.5-1.5v-15A1.5 1.5 0 0 1 8 3ZM11 18h2",
  compare: "M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7",
  ball: "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18ZM12 7l3.5 2.5-1.3 4h-4.4l-1.3-4Z",
  table: "M4 5h16v14H4zM4 10h16M10 5v14",
  pin: "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11ZM12 8a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z",
};

function edition(path: string, ed = "") {
  if (path.startsWith("/teknologji") || ed === "tech") return {
    ed: "tech",
    color: "#22a35a",
    items: [{ label: "Tech", href: "/teknologji", d: I.home }, { label: "Telefona", href: "/teknologji/telefona", d: I.phone }],
    center: { label: "Krahaso", href: "/teknologji/krahaso", d: I.compare },
  };
  if (path.startsWith("/sport") || ed === "sport") return {
    ed: "sport",
    color: "#2563EB",
    items: [{ label: "Sport", href: "/sport", d: I.home }, { label: "Lajmet", href: "/sport/lajmet", d: I.news }],
    center: { label: "Rezultatet", href: "/sport#rezultatet", d: I.table },
  };
  if (path.startsWith("/lugina") || ed === "lugina") return {
    ed: "lugina",
    color: "#EA580C",
    items: [{ label: "Ballina", href: "/", d: I.home }, { label: "Lugina", href: "/lugina", d: I.pin }],
    center: { label: "Kufiri", href: "/kufiri", d: I.car },
  };
  return {
    ed: "",
    color: "#D41C3D",
    items: [{ label: "Ballina", href: "/", d: I.home }, { label: "Lajmet", href: "/lajmet", d: I.news }],
    center: { label: "Kufiri", href: "/kufiri", d: I.car },
  };
}

// Faqet ku del (jo te lajmi i vetem, ai ka shiritin e vet)
const SHOW = ["/teknologji", "/sport", "/lugina", "/kosove", "/diaspora", "/lajmet", "/kufiri", "/nafta", "/moti", "/rryma", "/shengen", "/video", "/te-ruajturat", "/search", "/shqiperia", "/rajoni", "/bota", "/ekonomi", "/shendeti", "/magazina", "/kulture", "/kuriozitete", "/pune", "/shit-bli", "/evente", "/paga", "/rruga", "/programet"];

export default function BottomNav() {
  const path = usePathname() || "/";
  const visible = path === "/" || SHOW.some((p) => path === p || path.startsWith(p + "/"));
  const [qed, setQed] = useState("");
  useEffect(() => {
    const v = path === "/search" ? new URLSearchParams(window.location.search).get("ed") || "" : "";
    queueMicrotask(() => setQed(v));
  }, [path]);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    document.documentElement.classList.toggle("tp-has-bnav", visible);
  }, [visible]);
  if (!visible) return null;
  const e = edition(path, qed);
  const items: Item[] = [...e.items, e.center, { label: "Kërko", href: e.ed ? `/search?ed=${e.ed}` : "/search", d: I.search }];
  const isOn = (h: string) => (h === "/" ? path === "/" : path === h.split(/[#?]/)[0]);

  return (
    <nav aria-label="Navigimi" className="fixed inset-x-3 bottom-3 z-[90] lg:hidden" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
      {open && (
        <>
          <button aria-label="Mbyll" onClick={() => setOpen(false)} className="fixed inset-0 -z-10 bg-black/60" />
          <div className="mb-3 max-h-[65dvh] overflow-y-auto overscroll-contain rounded-2xl border border-white/10 p-4 shadow-2xl" style={{ background: "rgba(22,24,28,.98)" }}>
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-white/60">Edicionet dhe shërbimet</p>
              <button onClick={() => setOpen(false)} aria-label="Mbyll" className="grid h-8 w-8 place-items-center rounded-full bg-white/10 text-white">✕</button>
            </div>
            <div className="mb-4 grid grid-cols-4 gap-2">
              {[["Tempulli", "/", "#D41C3D", ""], ["Lugina", "/lugina", "#EA580C", "lugina"], ["Tech", "/teknologji", "#22a35a", "tech"], ["Sport", "/sport", "#2563EB", "sport"]].map(([n, h, c, k]) => (
                <Link key={h} href={h} onClick={() => setOpen(false)} className="rounded-xl py-2 text-center text-[13px] font-bold text-white" style={{ background: e.ed === k ? c : "rgba(255,255,255,.07)", border: `1px solid ${c}66` }}>{n}</Link>
              ))}
            </div>
            {ALL.map((g) => (
              <div key={g.name} className="mb-4 last:mb-0">
                <p className="mb-2 flex items-center gap-2 text-sm font-bold text-white"><span className="h-2 w-2 rounded-full" style={{ background: g.color }} />{g.name}</p>
                <div className="flex flex-wrap gap-2">
                  {g.links.map(([l, h]) => (
                    <Link key={h + l} href={h} onClick={() => setOpen(false)} className="rounded-full border border-white/15 px-3 py-1.5 text-[13px] font-semibold text-white/85 active:scale-95" style={{ borderColor: g.color + "55" }}>{l}</Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
      <div className="relative flex h-16 items-center justify-around rounded-2xl border border-white/10 px-1 shadow-2xl" style={{ background: "rgba(22,24,28,.96)", backdropFilter: "blur(12px)" }}>
        {items.map((it, i) =>
          i === 2 ? (
            <Link key={it.href} href={it.href} aria-label={it.label} className="flex flex-col items-center gap-0.5 text-[10px] font-bold" style={{ color: "#fff" }}>
              <span className="-mt-5 flex h-12 w-12 items-center justify-center rounded-full shadow-lg" style={{ background: e.color }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={it.d} /></svg>
              </span>
              {it.label}
            </Link>
          ) : (
            <Link key={it.href} href={it.href} aria-current={isOn(it.href) ? "page" : undefined} className="flex w-14 flex-col items-center gap-1 text-[10px] font-bold" style={{ color: isOn(it.href) ? e.color : "#AEB6C4" }}>
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={it.d} /></svg>
              {it.label}
            </Link>
          )
        )}
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Tempulli – edicionet dhe të gjitha shërbimet" className="flex w-14 flex-col items-center gap-1 text-[10px] font-bold" style={{ color: open ? e.color : "#AEB6C4" }}>
          <img src="/icon-192.png" alt="" width={22} height={22} className="h-[22px] w-[22px] rounded-md" style={{ outline: open ? `2px solid ${e.color}` : "none", outlineOffset: 2 }} />
          Më shumë
        </button>
      </div>
    </nav>
  );
}
