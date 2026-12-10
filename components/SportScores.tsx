"use client";

/* Rezultatet (dje / sot / neser) dhe tabelat e ligave per Tempulli Sport. Lexohen kur dalin ne ekran. */

import { useEffect, useRef, useState } from "react";

type T = { name: string; crest: string };
type Match = { id: number; date: string; status: string; league: string; home: T; away: T; hs: number | null; as: number | null };
type Row = { pos: number; name: string; crest: string; p: number; w: number; d: number; l: number; gd: number; pts: number };

const LEAGUES: [string, string][] = [["CL", "Champions League"], ["PL", "Premier League"], ["PD", "La Liga"], ["SA", "Serie A"], ["BL1", "Bundesliga"], ["FL1", "Ligue 1"]];
const TABLES = LEAGUES.filter(([c]) => c !== "CL");
const dayKey = (d: Date) => d.toLocaleDateString("sv-SE", { timeZone: "Europe/Belgrade" });
const hhmm = (d: string) => new Date(d).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Belgrade" });
const LIVE = ["IN_PLAY", "PAUSED", "LIVE"];

function Crest({ src }: { src: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={src} alt="" width={16} height={16} loading="lazy" className="h-4 w-4 shrink-0 object-contain" /> : <span className="h-4 w-4 shrink-0" />;
}

export default function SportScores() {
  const ref = useRef<HTMLElement>(null);
  const [on, setOn] = useState(false);
  const [tab, setTab] = useState<"sot" | "dje" | "neser" | "tabela">("sot");
  const [matches, setMatches] = useState<Match[] | null>(null);
  const [failed, setFailed] = useState(false);
  // sa ndeshje / rreshta te tabeles dalin para "Shfaq më shumë"
  const [more, setMore] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [league, setLeague] = useState("PL");
  const [tables, setTables] = useState<Record<string, Row[]>>({});
  const rows = tables[league] || null;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let t: ReturnType<typeof setInterval> | undefined;
    const load = () =>
      fetch("/api/sport").then((r) => r.json()).then((d) => {
        if (d.disabled) setDisabled(true);
        else if (d.error) setFailed(true);
        else {
          setFailed(false);
          setMatches(d.matches || []);
        }
      }).catch(() => setMatches((m) => m || []));
    const io = new IntersectionObserver((e) => {
      if (!e[0]?.isIntersecting) return;
      io.disconnect();
      setOn(true);
      load();
      t = setInterval(load, 120000);
    }, { rootMargin: "400px" });
    io.observe(el);
    return () => {
      io.disconnect();
      if (t) clearInterval(t);
    };
  }, []);

  useEffect(() => {
    if (!on || tab !== "tabela" || disabled || tables[league]) return;
    const put = (r: Row[]) => setTables((t) => ({ ...t, [league]: r }));
    fetch(`/api/sport?type=table&league=${league}`).then((r) => r.json()).then((d) => put(d.rows || [])).catch(() => put([]));
  }, [on, tab, league, disabled, tables]);

  if (disabled) return null;

  const now = new Date();
  const want = dayKey(new Date(now.getTime() + (tab === "dje" ? -1 : tab === "neser" ? 1 : 0) * 864e5));
  const list = (matches || []).filter((m) => dayKey(new Date(m.date)) === want);
  const allGroups = LEAGUES.map(([c, n]) => ({ c, n, items: list.filter((m) => m.league === c) })).filter((g) => g.items.length);
  // pa "Shfaq më shumë": gjithsej 6 ndeshje (live te parat)
  const LIMIT = 6;
  let left = LIMIT;
  const groups = more
    ? allGroups
    : allGroups
        .map((g) => {
          const items = [...g.items].sort((a, b) => Number(LIVE.includes(b.status)) - Number(LIVE.includes(a.status))).slice(0, Math.max(0, left));
          left -= items.length;
          return { ...g, items };
        })
        .filter((g) => g.items.length);
  const hidden = list.length - groups.reduce((n, g) => n + g.items.length, 0);
  const TABLE_LIMIT = 8;

  return (
    <section ref={ref} id="rezultatet" className="scroll-mt-32">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <h2 className="tp-t-mega tp-t-title text-4xl sm:text-5xl">Rezultatet</h2>
        <div className="flex flex-wrap gap-2">
          {([["dje", "Dje"], ["sot", "Sot"], ["neser", "Nesër"], ["tabela", "Tabelat"]] as const).map(([k, l]) => (
            <button key={k} type="button" onClick={() => { setTab(k); setMore(false); }} className={`rounded-full px-4 py-2 text-sm font-bold ${tab === k ? "tp-t-btn" : "tp-t-btn2"}`}>{l}</button>
          ))}
        </div>
      </div>

      {tab === "tabela" ? (
        <div>
          <div className="mb-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
            {TABLES.map(([c, n]) => (
              <button key={c} type="button" onClick={() => { setLeague(c); setMore(false); }} className={`shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-bold ${league === c ? "tp-t-chip" : "tp-t-muted"}`}>{n}</button>
            ))}
          </div>
          <div className="tp-t-card overflow-x-auto rounded-2xl">
            <table className="w-full min-w-[520px] text-sm">
              <thead>
                <tr className="tp-t-muted text-left text-[11px] uppercase tracking-wider">
                  <th className="px-4 py-3">#</th><th className="py-3">Klubi</th>
                  {["L", "F", "B", "H", "+/-", "Pikë"].map((h) => <th key={h} className="px-2 py-3 text-center">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {(rows ? (more ? rows : rows.slice(0, TABLE_LIMIT)) : Array.from({ length: 8 }, () => null)).map((r, i) => r ? (
                  <tr key={r.pos} className="border-t border-white/5">
                    <td className="tp-t-muted px-4 py-2 font-bold tabular-nums">{r.pos}</td>
                    <td className="py-2"><span className="tp-t-title flex items-center gap-2.5 font-bold"><Crest src={r.crest} />{r.name}</span></td>
                    {[r.p, r.w, r.d, r.l, r.gd > 0 ? `+${r.gd}` : r.gd].map((v, j) => <td key={j} className="tp-t-text px-2 py-2 text-center tabular-nums">{v}</td>)}
                    <td className="tp-t-title px-2 py-2 text-center font-black tabular-nums">{r.pts}</td>
                  </tr>
                ) : (
                  <tr key={i} className="border-t border-white/5"><td colSpan={8} className="h-10 animate-pulse" /></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : failed && !matches ? (
        <p className="tp-t-card tp-t-text rounded-2xl px-5 py-6">Rezultatet nuk po ngarkohen tani. Provo përsëri pas pak.</p>
      ) : !matches ? (
        <div className="grid gap-3 sm:grid-cols-2">{Array.from({ length: 4 }, (_, i) => <div key={i} className="tp-t-card h-24 animate-pulse rounded-2xl" />)}</div>
      ) : groups.length === 0 ? (
        <p className="tp-t-card tp-t-text rounded-2xl px-5 py-6">Nuk ka ndeshje në ligat kryesore {tab === "dje" ? "dje" : tab === "neser" ? "nesër" : "sot"}.</p>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {groups.map((g) => (
            <div key={g.c} className="tp-t-card h-fit rounded-2xl px-4 py-3">
              <p className="tp-t-label !mb-2">{g.n}</p>
              {g.items.map((m) => {
                const live = LIVE.includes(m.status);
                const done = m.status === "FINISHED";
                return (
                  <div key={m.id} className="flex items-center gap-3 border-t border-white/5 py-1.5 first:border-t-0">
                    <span className={`w-12 shrink-0 text-xs font-bold ${live ? "text-[#ef4444]" : "tp-t-muted"}`}>{live ? "● LIVE" : done ? "Përf." : hhmm(m.date)}</span>
                    <div className="min-w-0 flex-1 space-y-1">
                      {([[m.home, m.hs], [m.away, m.as]] as [T, number | null][]).map(([t, s], j) => (
                        <div key={j} className="flex items-center justify-between gap-2">
                          <span className="tp-t-title flex min-w-0 items-center gap-2 text-[13px] font-semibold"><Crest src={t.crest} /><span className="truncate">{t.name}</span></span>
                          <span className="tp-t-title font-black tabular-nums">{s ?? (live || done ? 0 : "")}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}
      {((tab === "tabela" && rows && rows.length > TABLE_LIMIT) || (tab !== "tabela" && (hidden > 0 || more))) && (
        <div className="mt-3 flex justify-center">
          <button type="button" onClick={() => setMore((v) => !v)} className="tp-t-btn2 rounded-full px-5 py-2 text-sm font-bold">
            {more ? "Shfaq më pak" : tab === "tabela" ? "Shfaq gjithë tabelën" : `Shfaq më shumë (${hidden})`}
          </button>
        </div>
      )}
      <p className="tp-t-muted mt-3 text-[11px]">Të dhënat: football-data.org · rifreskohen çdo 2 minuta</p>
    </section>
  );
}
