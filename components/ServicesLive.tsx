"use client";
/* Paneli "Sot" në meny: Moti, Rryma, Nafta, Kufiri, Shengen – me vlerën e shkurtër pranë.
   Lexohet vetëm kur hapet menyja. */
import Link from "next/link";
import { useEffect, useState } from "react";
import LineIcon, { type LineIconName } from "./LineIcon";

type Row = { href: string; icon: LineIconName; label: string; value: string };

const num = (v: string) => {
  const n = (v || "").match(/\d+/g);
  return n ? Math.max(...n.map(Number)) : 0;
};

export default function ServicesLive({ onPick, title = "Sot" }: { onPick?: () => void; title?: string }) {
  const [v, setV] = useState<Record<string, string>>({});
  const [show, setShow] = useState<Record<string, boolean> | null>(null);

  useEffect(() => {
    let alive = true;
    const put = (k: string, val: string) => alive && val && setV((o) => ({ ...o, [k]: val }));
    fetch("https://api.open-meteo.com/v1/forecast?latitude=42.6629&longitude=21.1655&current=temperature_2m&timezone=Europe%2FBelgrade")
      .then((r) => r.json())
      .then((d) => typeof d?.current?.temperature_2m === "number" && put("moti", `${Math.round(d.current.temperature_2m)}° Prishtinë`))
      .catch(() => {});
    fetch("/api/sherbime")
      .then((r) => r.json())
      .then((d) => {
        setShow(d?.show || { moti: true, nafta: true, kufiri: true, rryma: false });
        put("rryma", d?.rryma || "");
        put("nafta", d?.nafta || "");
      })
      .catch(() => setShow({ moti: true, nafta: true, kufiri: true, rryma: false }));
    fetch("/api/kufiri")
      .then((r) => r.json())
      .then((d) => {
        const rows: { carIn: string; carOut: string }[] = d?.mpb?.rows || [];
        if (rows.length) put("kufiri", `deri ${Math.max(...rows.map((x) => Math.max(num(x.carIn), num(x.carOut))))} min`);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const all: (Row & { id: string })[] = [
    { id: "moti", href: "/moti", icon: "sun", label: "Moti", value: v.moti || "" },
    { id: "nafta", href: "/nafta", icon: "flame", label: "Nafta (dizel)", value: v.nafta || "" },
    { id: "kufiri", href: "/kufiri", icon: "car", label: "Kufiri live", value: v.kufiri || "" },
    { id: "rryma", href: "/rryma", icon: "zap", label: "Rryma sot", value: v.rryma || "" },
  ];
  // Rreshtat qe admini i ka ndezur (Dashboard → Rryma & Nafta sot → Paneli "Sot")
  const rows = show ? all.filter((r) => show[r.id]) : [];
  if (!rows.length) return null;

  return (
    <div>
      <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#f04b68]">{title}</p>
      <div className="grid gap-2">
        {rows.map((r) => (
          <Link key={r.href} href={r.href} onClick={onPick} className="group flex items-center justify-between gap-3 rounded-xl border border-white/10 px-3.5 py-2.5 transition-colors hover:border-[#f04b68]/50 hover:bg-white/10 active:scale-[0.99]">
            <span className="flex min-w-0 items-center gap-2.5 text-[14px] font-semibold text-white">
              <LineIcon name={r.icon} size={18} className="text-[#f04b68]" />
              <span className="truncate">{r.label}</span>
            </span>
            <span className="flex shrink-0 items-center gap-2">
              <span className="text-[13px] font-extrabold text-white/85 tabular-nums">{r.value}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="text-[#f04b68] transition-transform group-hover:translate-x-0.5"><path d="m9 6 6 6-6 6" /></svg>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
