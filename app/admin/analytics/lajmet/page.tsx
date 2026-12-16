"use client";

import Link from "next/link";
import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../../../../lib/supabase";

type KN = { k: string; n: number };
type Row = {
  slug: string; title: string; category: string | null; published_at: string;
  views: number; readers: number; avg_read: number | null; avg_scroll: number | null;
  finished_pct: number | null; mobile_pct: number | null; top_source: string | null;
};
type Detail = {
  views: number; readers: number; avg_read: number | null; avg_scroll: number | null; returning: number;
  sources: KN[]; devices: KN[]; os: KN[]; countries: KN[]; cities: KN[]; campaigns: KN[];
  hours: number[]; days: { d: string; n: number }[];
  scroll: { p25: number; p50: number; p75: number; p100: number; measured: number };
};
type Overview = {
  visitors: number; new_visitors: number; sessions: number; pages_per_session: number | null;
  avg_session_sec: number | null; avg_read: number | null; cities: KN[]; sources: KN[];
  heat: { d: number; h: number; n: number }[];
};

const RED = "#d41c3d";
const PERIODS = [
  { k: "sot", l: "Sot" }, { k: "dje", l: "Dje" }, { k: "7", l: "7 ditë" }, { k: "30", l: "30 ditë" }, { k: "90", l: "90 ditë" },
] as const;
type PK = (typeof PERIODS)[number]["k"];
const DAYS = ["Hën", "Mar", "Mër", "Enj", "Pre", "Sht", "Die"];
const DEV: Record<string, string> = { mobile: "📱 Telefon", desktop: "💻 Kompjuter", tablet: "📟 Tablet" };

function range(p: PK): [string, string] {
  const now = new Date();
  const start = new Date(now.toLocaleString("en-US", { timeZone: "Europe/Belgrade" }));
  const offset = now.getTime() - start.getTime();
  start.setHours(0, 0, 0, 0);
  const today = new Date(start.getTime() + offset);
  if (p === "sot") return [today.toISOString(), now.toISOString()];
  if (p === "dje") return [new Date(today.getTime() - 864e5).toISOString(), today.toISOString()];
  return [new Date(now.getTime() - Number(p) * 864e5).toISOString(), now.toISOString()];
}
const fmt = (n: number | null | undefined) => (n == null ? "—" : Math.round(n).toLocaleString("sq-AL"));
const dur = (s: number | null | undefined) => (s == null ? "—" : s < 60 ? `${Math.round(s)} sek` : `${Math.floor(s / 60)} min ${Math.round(s % 60)} sek`);
const date = (d: string) => new Date(d).toLocaleDateString("sq-AL", { day: "numeric", month: "short", timeZone: "Europe/Belgrade" });

function Bars({ items, label = (k: string) => k, max = 8 }: { items: KN[]; label?: (k: string) => string; max?: number }) {
  const total = items.reduce((a, b) => a + b.n, 0) || 1;
  const top = items[0]?.n || 1;
  if (!items.length) return <p className="text-sm text-gray-400">S’ka të dhëna.</p>;
  return (
    <ul className="space-y-2">
      {items.slice(0, max).map((x) => (
        <li key={x.k} className="text-sm">
          <div className="flex justify-between gap-3"><span className="truncate font-semibold">{label(x.k)}</span><span className="shrink-0 tabular-nums text-gray-500">{fmt(x.n)} · {Math.round((100 * x.n) / total)}%</span></div>
          <div className="mt-1 h-1.5 rounded-full bg-gray-100"><div className="h-1.5 rounded-full" style={{ width: `${(100 * x.n) / top}%`, background: RED }} /></div>
        </li>
      ))}
    </ul>
  );
}

function Card({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm">
      <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">{label}</p>
      <p className="mt-1 text-2xl font-extrabold tabular-nums">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-gray-500">{sub}</p>}
    </div>
  );
}

function Box({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl bg-white p-5 shadow-sm ${className}`}>
      <p className="mb-3 font-extrabold">{title}</p>
      {children}
    </section>
  );
}

function ArticleDetail({ slug, from, to }: { slug: string; from: string; to: string }) {
  const [d, setD] = useState<Detail | null | false>(null);
  useEffect(() => {
    let alive = true;
    supabase.rpc("get_article_detail", { p_slug: slug, p_from: from, p_to: to }).then(({ data, error }) => alive && setD(error || !data ? false : (data as Detail)));
    return () => { alive = false; };
  }, [slug, from, to]);
  if (d === null) return <p className="p-4 text-sm text-gray-400">Duke ngarkuar…</p>;
  if (d === false) return <p className="p-4 text-sm text-red-600">Detajet nuk u ngarkuan.</p>;
  const hmax = Math.max(1, ...d.hours);
  const dmax = Math.max(1, ...d.days.map((x) => x.n));
  const m = d.scroll.measured || 0;
  const funnel = [["25%", d.scroll.p25], ["50%", d.scroll.p50], ["75%", d.scroll.p75], ["Deri në fund", d.scroll.p100]] as const;
  return (
    <div className="grid gap-4 bg-gray-50 p-4 md:grid-cols-2 xl:grid-cols-3">
      <div className="grid grid-cols-2 gap-3 md:col-span-2 xl:col-span-3 xl:grid-cols-5">
        <Card label="Lexime" value={fmt(d.views)} />
        <Card label="Lexues unikë" value={fmt(d.readers)} />
        <Card label="Të kthyer" value={fmt(d.returning)} sub={`${fmt(d.readers - d.returning)} të rinj`} />
        <Card label="Koha mes. e leximit" value={dur(d.avg_read)} />
        <Card label="Sa e lexuan" value={d.avg_scroll == null ? "—" : `${d.avg_scroll}%`} sub="mesatarisht i lajmit" />
      </div>
      <Box title="Nga ku erdhën"><Bars items={d.sources} /></Box>
      <Box title="Sa e lexuan (skrollimi)">
        {m === 0 ? <p className="text-sm text-gray-400">Matet për leximet e reja (pas SQL 37).</p> : (
          <ul className="space-y-2">
            {funnel.map(([l, n]) => (
              <li key={l} className="text-sm">
                <div className="flex justify-between"><span className="font-semibold">{l}</span><span className="tabular-nums text-gray-500">{Math.round((100 * n) / m)}%</span></div>
                <div className="mt-1 h-1.5 rounded-full bg-gray-100"><div className="h-1.5 rounded-full" style={{ width: `${(100 * n) / m}%`, background: RED }} /></div>
              </li>
            ))}
          </ul>
        )}
      </Box>
      <Box title="Pajisjet & sistemi">
        <Bars items={d.devices} label={(k) => DEV[k] || k} />
        <div className="mt-4"><Bars items={d.os} max={4} /></div>
      </Box>
      <Box title="Qytetet"><Bars items={d.cities} max={10} /></Box>
      <Box title="Shtetet"><Bars items={d.countries} max={8} /></Box>
      <Box title="Kampanjat (utm)"><Bars items={d.campaigns} /></Box>
      <Box title="Sipas orës (ora e Kosovës)" className="md:col-span-2 xl:col-span-2">
        <div className="flex h-28 items-end gap-1">
          {d.hours.map((n, h) => (
            <div key={h} className="flex flex-1 flex-col items-center gap-1" title={`${h}:00 – ${n} lexime`}>
              <div className="w-full rounded-t" style={{ height: `${(100 * n) / hmax}%`, minHeight: n ? 3 : 0, background: RED }} />
              <span className="text-[9px] text-gray-400">{h % 3 === 0 ? h : ""}</span>
            </div>
          ))}
        </div>
      </Box>
      <Box title="Sipas ditëve">
        <div className="flex h-28 items-end gap-1">
          {d.days.map((x) => (
            <div key={x.d} className="flex flex-1 flex-col items-center gap-1" title={`${x.d}: ${x.n}`}>
              <div className="w-full rounded-t" style={{ height: `${(100 * x.n) / dmax}%`, minHeight: 3, background: RED }} />
            </div>
          ))}
        </div>
        <p className="mt-1 text-[10px] text-gray-400">{d.days[0]?.d} → {d.days[d.days.length - 1]?.d}</p>
      </Box>
    </div>
  );
}

type SortKey = "views" | "readers" | "avg_read" | "finished_pct" | "mobile_pct" | "published_at";

export default function LajmetStatsPage() {
  const [period, setPeriod] = useState<PK>("7");
  const [from, to] = useMemo(() => range(period), [period]);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [ov, setOv] = useState<Overview | null>(null);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<SortKey>("views");
  const [open, setOpen] = useState<string | null>(null);

  const load = useCallback(async () => {
    setRows(null); setOv(null); setErr(""); setOpen(null);
    const [a, b] = await Promise.all([
      supabase.rpc("get_article_stats", { p_from: from, p_to: to }),
      supabase.rpc("get_readers_overview", { p_from: from, p_to: to }),
    ]);
    if (a.error || b.error) setErr("Gabim: " + (a.error || b.error)!.message + " (a e ke ekzekutuar SQL 37?)");
    setRows((a.data as Row[]) || []);
    setOv((b.data as Overview) || null);
  }, [from, to]);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (rows || [])
      .filter((r) => !s || r.title.toLowerCase().includes(s) || (r.category || "").toLowerCase().includes(s))
      .sort((a, b) => (sort === "published_at" ? Date.parse(b.published_at) - Date.parse(a.published_at) : (Number(b[sort]) || 0) - (Number(a[sort]) || 0)));
  }, [rows, q, sort]);

  function csv() {
    const head = ["Lajmi", "Rubrika", "Publikuar", "Lexime", "Lexues unikë", "Koha mes. (sek)", "Deri në fund %", "Telefon %", "Burimi kryesor", "Linku"];
    const lines = list.map((r) => [r.title, r.category || "", r.published_at.slice(0, 10), r.views, r.readers, r.avg_read ?? "", r.finished_pct ?? "", r.mobile_pct ?? "", r.top_source ?? "", `https://www.tempulli.info/${r.slug}`]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","));
    const blob = new Blob(["﻿" + [head.join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `tempulli-lajmet-${period}.csv`; a.click();
  }

  const heatMax = Math.max(1, ...(ov?.heat || []).map((x) => x.n));
  const heat = (d: number, h: number) => ov?.heat.find((x) => x.d === d && x.h === h)?.n || 0;
  const th = (k: SortKey, l: string) => (
    <th className="cursor-pointer select-none px-3 py-2 text-right" onClick={() => setSort(k)}>
      <span className={sort === k ? "text-[#d41c3d]" : ""}>{l}{sort === k ? " ↓" : ""}</span>
    </th>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl bg-white p-6 shadow-sm">
        <div>
          <Link href="/admin/analytics" className="text-sm font-bold text-gray-500 hover:text-[#d41c3d]">← Shikueshmëria</Link>
          <h1 className="mt-1 text-2xl font-extrabold text-[#d41c3d]">Lajmet & lexuesit</h1>
          <p className="mt-1 text-sm text-gray-500">Çka lexohet, sa kohë, deri ku, nga cilët qytete dhe nga ku vijnë lexuesit. Vetëm lexues realë (pa bot).</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {PERIODS.map((p) => (
            <button key={p.k} onClick={() => setPeriod(p.k)} className={`rounded-full px-4 py-2 text-sm font-bold ${period === p.k ? "bg-black text-white" : "bg-gray-100 text-gray-700"}`}>{p.l}</button>
          ))}
        </div>
      </div>
      {err && <p className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{err}</p>}

      {/* LEXUESIT */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-7">
        <Card label="Vizitorë" value={fmt(ov?.visitors)} />
        <Card label="Të rinj" value={fmt(ov?.new_visitors)} sub={ov ? `${Math.round((100 * ov.new_visitors) / Math.max(1, ov.visitors))}%` : undefined} />
        <Card label="Të kthyer" value={fmt(ov ? ov.visitors - ov.new_visitors : null)} sub="kanë ardhur edhe më parë" />
        <Card label="Vizita (seanca)" value={fmt(ov?.sessions)} />
        <Card label="Faqe për vizitë" value={ov?.pages_per_session == null ? "—" : String(ov.pages_per_session).replace(".", ",")} />
        <Card label="Kohëzgjatja e vizitës" value={dur(ov?.avg_session_sec)} />
        <Card label="Koha e leximit" value={dur(ov?.avg_read)} sub="mesatarisht për lajm" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Box title="Qytetet e lexuesve"><Bars items={ov?.cities || []} max={10} /></Box>
        <Box title="Nga ku vijnë"><Bars items={ov?.sources || []} /></Box>
        <Box title="Kur lexojnë (dita × ora)">
          <div className="overflow-x-auto">
            <table className="text-[9px]">
              <tbody>
                {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                  <tr key={d}>
                    <td className="pr-1 font-bold text-gray-500">{DAYS[d - 1]}</td>
                    {Array.from({ length: 24 }, (_, h) => {
                      const n = heat(d, h);
                      return <td key={h} title={`${DAYS[d - 1]} ${h}:00 – ${n}`} className="h-4 w-3 rounded-sm" style={{ background: n ? `rgba(212,28,61,${0.12 + (0.88 * n) / heatMax})` : "#f3f4f6" }} />;
                    })}
                  </tr>
                ))}
                <tr><td />{Array.from({ length: 24 }, (_, h) => <td key={h} className="text-center text-gray-400">{h % 6 === 0 ? h : ""}</td>)}</tr>
              </tbody>
            </table>
          </div>
        </Box>
      </div>

      {/* LAJMET */}
      <section className="rounded-2xl bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 p-5">
          <p className="font-extrabold">Lajmet e lexuara {rows && <span className="text-sm font-semibold text-gray-400">({list.length})</span>}</p>
          <div className="flex gap-2">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Kërko lajmin ose rubrikën…" className="w-56 rounded-lg border border-gray-200 px-3 py-2 text-sm" />
            <button onClick={csv} className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-bold">Eksporto CSV</button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-sm">
            <thead className="border-y border-gray-100 bg-gray-50 text-[11px] font-bold uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-3 py-2 text-left">#</th>
                <th className="cursor-pointer px-3 py-2 text-left" onClick={() => setSort("published_at")}><span className={sort === "published_at" ? "text-[#d41c3d]" : ""}>Lajmi{sort === "published_at" ? " ↓" : ""}</span></th>
                {th("views", "Lexime")}
                {th("readers", "Lexues")}
                {th("avg_read", "Koha mes.")}
                {th("finished_pct", "Deri në fund")}
                {th("mobile_pct", "Telefon")}
                <th className="px-3 py-2 text-left">Burimi kryesor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows === null ? (
                <tr><td colSpan={8} className="p-5 text-gray-400">Duke ngarkuar…</td></tr>
              ) : list.length === 0 ? (
                <tr><td colSpan={8} className="p-5 text-gray-400">S’ka lexime në këtë periudhë.</td></tr>
              ) : list.map((r, i) => (
                <Fragment key={r.slug}>
                  <tr onClick={() => setOpen(open === r.slug ? null : r.slug)} className={`cursor-pointer hover:bg-gray-50 ${open === r.slug ? "bg-red-50/40" : ""}`}>
                    <td className="px-3 py-2.5 text-gray-400">{i + 1}</td>
                    <td className="max-w-[420px] px-3 py-2.5">
                      <p className="truncate font-bold">{r.title}</p>
                      <p className="text-xs text-gray-400">{r.category || "—"} · {date(r.published_at)} · <a href={`/${r.slug}`} target="_blank" onClick={(e) => e.stopPropagation()} className="underline">hap ↗</a></p>
                    </td>
                    <td className="px-3 py-2.5 text-right font-extrabold tabular-nums">{fmt(r.views)}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{fmt(r.readers)}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{r.avg_read == null ? <span className="text-xs text-gray-300" title="Ky lexim ishte para se të fillonte matja e kohës">pa matje</span> : dur(r.avg_read)}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{r.finished_pct == null ? <span className="text-xs text-gray-300" title="Ky lexim ishte para se të fillonte matja e skrollimit">pa matje</span> : `${r.finished_pct}%`}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{r.mobile_pct == null ? "—" : `${r.mobile_pct}%`}</td>
                    <td className="px-3 py-2.5">{r.top_source || "—"}</td>
                  </tr>
                  {open === r.slug && (
                    <tr><td colSpan={8} className="p-0"><ArticleDetail slug={r.slug} from={from} to={to} /></td></tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
        <p className="p-4 text-xs text-gray-400">Kliko një lajm për detajet. “Koha mes.” dhe “Deri në fund” maten vetëm për leximet e reja (pas SQL 37) – leximet më të vjetra shfaqen “pa matje”. “Deri në fund” = lexuesi arriti të paktën 75% të tekstit të lajmit.</p>
      </section>
    </div>
  );
}
