"use client";
/* Ikonat lart djathtas te Tech (si 9to5Mac): Na ndiq (hapet), Dërgo lajm, Krahaso, Si ta rregulloj, Light/Dark, Kërko. */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { applyPref, getPref, MODE_EVENT, resolve, themeEnabled } from "../lib/theme";

const S = (d: string) => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
export type Ed = "tech" | "sport" | "info" | "lugina";
const IG: Record<Ed, string> = {
  tech: "https://www.instagram.com/tempullitech/",
  sport: "https://www.instagram.com/tempulli.info/",
  info: "https://www.instagram.com/tempulli.info/",
  lugina: "https://www.instagram.com/tempullilugina/",
};
const FOLLOW = "M15 19a6 6 0 0 0-12 0M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM19 8v6M16 11h6";
const TOOLS: Record<Ed, [string, string, string][]> = {
  tech: [
    ["Cilin ta blej?", "/teknologji/krahaso", "M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"],
    ["Si ta rregulloj", "/teknologji/tema/si-ta-besh", "M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4 2.6-2.6Z"],
  ],
  sport: [["Rezultatet", "/sport#rezultatet", "M4 5h16v14H4zM4 10h16M10 5v14"]],
  info: [],
  lugina: [],
};
const ACC: Record<Ed, string> = { tech: "#34c47e", sport: "#3b82f6", info: "#D41C3D", lugina: "#EA580C" };
const SOCIALS: [string, string, string][] = [
  ["Instagram", "https://www.instagram.com/tempullitech/", "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4ZM12 8.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7ZM17.5 6.5h.01"],
  ["Facebook", "https://www.facebook.com/Tempulli.official", "M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8Z"],
  ["Video", "https://www.instagram.com/tempullivideo/", "M4 6h12v12H4zM16 10l5-3v10l-5-3"],
];

function Tip({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <span className="group relative flex">
      {children}
      <span className="pointer-events-none absolute left-1/2 top-full z-50 mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-md px-2 py-1 text-[11px] font-bold opacity-0 transition-opacity group-hover:opacity-100" style={{ background: "#fff", color: "#111" }}>
        {label}
      </span>
    </span>
  );
}

export default function TechHeaderTools({ menu = false, onPick, ed = "tech" }: { menu?: boolean; onPick?: () => void; ed?: Ed }) {
  // Te Tempulli/Lugina kerkimi dhe "+" (publiko) jane tashme ne header – ketu Na ndiq + Dërgo lajm + tema
  const lite = ed === "info" || ed === "lugina";
  const socials: [string, string, string][] = [[SOCIALS[0][0], IG[ed], SOCIALS[0][2]], SOCIALS[1], SOCIALS[2]];
  const tools = TOOLS[ed];
  const router = useRouter();
  const [follow, setFollow] = useState(false);
  const [search, setSearch] = useState(false);
  const [q, setQ] = useState("");
  const [themeOn, setThemeOn] = useState(false);
  const [dark, setDark] = useState(true);

  useEffect(() => {
    themeEnabled().then(setThemeOn).catch(() => {});
    const sync = () => setDark(resolve(getPref()) === "dark");
    queueMicrotask(sync);
    window.addEventListener(MODE_EVENT, sync);
    return () => window.removeEventListener(MODE_EVENT, sync);
  }, []);

  const btn = lite
    ? "flex h-10 w-10 items-center justify-center rounded-full text-white hover:bg-white/10"
    : "tp-t-iconbtn flex h-9 w-9 items-center justify-center rounded-full";

  // Telefon/tablet: brenda menyse, si rresht me ikona dhe emra
  if (menu) {
    const items: [string, string, string, boolean][] = [
      ...socials.map(([n, u, d]) => [n, u, d, true] as [string, string, string, boolean]),
      ["Dërgo lajm", "/rreth-nesh#kontakt", "M4 5h16v11H8l-4 4V5ZM8 9h8M8 12h5", false],
      ...tools.map(([n, h, d]) => [n, h, d, false] as [string, string, string, boolean]),
    ];
    return (
      <div className="-mx-1 flex gap-1 overflow-x-auto px-1 py-1 [scrollbar-width:none] lg:hidden">
        {items.map(([n, h, d, ext]) => (
          <a key={n} href={h} onClick={onPick} {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="flex w-[74px] shrink-0 flex-col items-center gap-1.5 rounded-xl py-2 text-center text-[11px] font-bold hover:bg-white/5">
            <span className="tp-t-iconbtn flex h-11 w-11 items-center justify-center rounded-full">{S(d)}</span>
            {n}
          </a>
        ))}
        {themeOn && (
          <button type="button" onClick={() => applyPref(dark ? "light" : "dark")} className="flex w-[74px] shrink-0 flex-col items-center gap-1.5 rounded-xl py-2 text-center text-[11px] font-bold hover:bg-white/5">
            <span className="tp-t-iconbtn flex h-11 w-11 items-center justify-center rounded-full">
              {dark ? S("M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8ZM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4") : S("M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11Z")}
            </span>
            {dark ? "E bardhë" : "E errët"}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="hidden items-center gap-0.5 lg:flex">
      {follow && (
        <span className="mr-1 flex items-center gap-0.5">
          {socials.map(([n, u, d]) => (
            <Tip key={n} label={n}>
              <a href={u} target="_blank" rel="noopener noreferrer" aria-label={n} className={btn}>{S(d)}</a>
            </Tip>
          ))}
        </span>
      )}
      <Tip label={follow ? "Mbyll" : "Na ndiq"}>
        <button type="button" onClick={() => setFollow((v) => !v)} aria-label="Na ndiq" aria-expanded={follow} className={btn}>{S(follow ? "M6 6l12 12M18 6L6 18" : FOLLOW)}</button>
      </Tip>
      <Tip label="Na dërgo një lajm">
        <Link href="/rreth-nesh#kontakt" aria-label="Na dërgo një lajm" className={btn}>{S("M4 5h16v11H8l-4 4V5ZM8 9h8M8 12h5")}</Link>
      </Tip>
      {tools.map(([n, h, d]) => (
        <Tip key={h} label={n}>
          <Link href={h} aria-label={n} className={btn}>{S(d)}</Link>
        </Tip>
      ))}
      {themeOn && (
        <Tip label={dark ? "Pamja e bardhë" : "Pamja e errët"}>
          <button type="button" onClick={() => applyPref(dark ? "light" : "dark")} aria-label="Ndrysho pamjen" className={btn}>
            {dark ? S("M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8ZM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4") : S("M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11Z")}
          </button>
        </Tip>
      )}
      {lite ? null : search ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}&ed=${ed}`);
          }}
          className="ml-1 flex items-center"
        >
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} onBlur={() => !q && setSearch(false)} placeholder="Kërko…" aria-label="Kërko" className="h-9 w-44 rounded-full border border-white/15 bg-transparent px-3 text-sm outline-none " style={{ borderColor: q ? ACC[ed] : undefined }} />
        </form>
      ) : (
        <Tip label="Kërko">
          <button type="button" onClick={() => setSearch(true)} aria-label="Kërko" className={btn}>{S("M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14ZM20 20l-4-4")}</button>
        </Tip>
      )}
    </div>
  );
}
