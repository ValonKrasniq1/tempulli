
"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../../../lib/supabase";

type JsonRecord = Record<string, unknown>;

type TimelineRow = {
  bucket: string;
  views: number;
  unique_visitors: number;
};

type TimelineMode = "minute" | "hour" | "day";
type Preset = "today" | "yesterday" | "7" | "30" | "90" | "custom";

const TIMEZONE = "Europe/Belgrade";

function record(value: unknown): JsonRecord {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as JsonRecord)
    : {};
}

function array(value: unknown): JsonRecord[] {
  return Array.isArray(value) ? value.map(record) : [];
}

function num(value: unknown): number {
  const result = Number(value ?? 0);
  return Number.isFinite(result) ? result : 0;
}

function str(value: unknown): string {
  return value == null ? "" : String(value);
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat("sq-AL").format(value);
}

function localParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const get = (name: string) =>
    parts.find((part) => part.type === name)?.value ?? "00";

  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    time: `${get("hour")}:${get("minute")}:${get("second")}`,
  };
}

function addDays(day: string, amount: number) {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

function timezoneOffsetMs(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const get = (name: string) =>
    Number(parts.find((part) => part.type === name)?.value ?? 0);

  const asUtc = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour"),
    get("minute"),
    get("second")
  );

  return asUtc - Math.floor(date.getTime() / 1000) * 1000;
}

function localToUtc(day: string, time = "00:00:00") {
  const guess = new Date(`${day}T${time}Z`);
  let result = new Date(guess.getTime() - timezoneOffsetMs(guess));

  result = new Date(guess.getTime() - timezoneOffsetMs(result));

  return result;
}

function getRange(
  preset: Preset,
  customStart: string,
  customEnd: string,
  now: Date
) {
  const today = localParts(now).date;

  if (preset === "today") {
    return {
      start: localToUtc(today),
      end: now,
      label: "Sot",
    };
  }

  if (preset === "yesterday") {
    const yesterday = addDays(today, -1);
    return {
      start: localToUtc(yesterday),
      end: localToUtc(today),
      label: "Dje",
    };
  }

  if (preset === "custom") {
    return {
      start: localToUtc(customStart),
      end: localToUtc(addDays(customEnd, 1)),
      label: `${customStart} – ${customEnd}`,
    };
  }

  const days = Number(preset);

  return {
    start: localToUtc(addDays(today, -(days - 1))),
    end: now,
    label: `${days} ditët e fundit`,
  };
}

function getTimelineRows(value: unknown): TimelineRow[] {
  let source: unknown = value;

  if (!Array.isArray(source)) {
    const obj = record(source);
    source = obj.timeline ?? obj.data ?? obj.rows ?? [];
  }

  return array(source)
    .map((row) => ({
      bucket: str(
        row.period_start ?? row.bucket ??
          row.period ??
          row.time_bucket ??
          row.date ??
          row.hour
      ),
      views: num(
        row.views ??
          row.page_views ??
          row.total_views ??
          row.total
      ),
      unique_visitors: num(
        row.unique_visitors ?? row.visitors ?? row.uniques
      ),
    }))
    .filter((row) => row.bucket)
    .sort((a, b) => a.bucket.localeCompare(b.bucket));
}

function formatBucket(bucket: string, mode: TimelineMode) {
  const date = new Date(bucket);

  if (Number.isNaN(date.getTime())) return bucket;

  if (mode === "day") {
    return new Intl.DateTimeFormat("sq-AL", {
      timeZone: TIMEZONE,
      day: "2-digit",
      month: "2-digit",
    }).format(date);
  }

  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TIMEZONE,
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: mode === "minute" ? "2-digit" : undefined,
    hourCycle: "h23",
  }).format(date);
}

/* Emra te kuptueshem per faqet, burimet dhe pajisjet */
const SECTION_NAMES: [RegExp, string][] = [
  [/^\/$/, "Ballina"],
  [/^\/discover/, "Lajm pas lajmi"],
  [/^\/lajmet/, "Të gjitha lajmet"],
  [/^\/teknologji\/?$/, "Tempulli Tech – ballina"],
  [/^\/sport\/?$/, "Tempulli Sport – ballina"],
  [/^\/lugina\/?$/, "Lugina – ballina"],
  [/^\/kufiri/, "Kufiri live"],
  [/^\/nafta/, "Nafta sot"],
  [/^\/rryma/, "Rryma sot"],
  [/^\/moti/, "Moti"],
  [/^\/search/, "Kërkimi"],
  [/^\/pune/, "Punë"],
  [/^\/shit-bli/, "Shit-Bli"],
];
const EDITIONS: [string, string, RegExp][] = [
  ["Tech", "#22a35a", /^\/teknologji/],
  ["Sport", "#2563EB", /^\/sport/],
  ["Lugina", "#EA580C", /^\/lugina/],
  ["Shërbimet", "#a855f7", /^\/(kufiri|nafta|rryma|moti|paga|shengen|rruga)/],
  ["Punë & Shit-Bli", "#eab308", /^\/(pune|shit-bli|shpallje|evente)/],
];
const SOURCE_NAMES: Record<string, string> = {
  direct: "Direkt (shkruan adresën / ruajtur)",
  organic: "Google & motorët e kërkimit",
  search: "Google & motorët e kërkimit",
  social: "Rrjetet sociale",
  referral: "Faqe të tjera",
  email: "Email",
  paid: "Reklama me pagesë",
  internal: "Brenda portalit",
};
const DEVICE_NAMES: Record<string, string> = { mobile: "📱 Telefon", desktop: "💻 Kompjuter", tablet: "📲 Tablet" };
function cleanPath(p: string) {
  return (p || "").split("?")[0] || "/";
}
function pageLabel(path: string, titles: Record<string, string>) {
  const p = cleanPath(path);
  for (const [re, n] of SECTION_NAMES) if (re.test(p)) return n;
  const slug = p.replace(/^\/(article\/)?/, "").split("/")[0];
  return titles[slug] || p;
}

/* Grafiku si vije e bute me hije; kur e prek, del pika dhe etiketa; kulmi theksohet. */
function TrafficChart({ rows, mode }: { rows: TimelineRow[]; mode: TimelineMode }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 1000, H = 260, P = 10;
  const max = Math.max(1, ...rows.map((r) => r.views));
  const peakI = rows.reduce((b, r, i) => (r.views > rows[b].views ? i : b), 0);
  const x = (i: number) => (rows.length < 2 ? W / 2 : P + (i / (rows.length - 1)) * (W - 2 * P));
  const y = (v: number) => H - P - (v / max) * (H - 2 * P - 20);
  const pts = rows.map((r, i) => [x(i), y(r.views)] as [number, number]);
  // vije e bute (Catmull-Rom -> Bezier)
  let d = pts.length ? `M${pts[0][0]},${pts[0][1]}` : "";
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`;
  }
  const area = pts.length ? `${d} L${pts[pts.length - 1][0]},${H} L${pts[0][0]},${H} Z` : "";
  const hi = hover ?? peakI;
  const r = rows[hi];
  const [hx, hy] = pts[hi] || [W / 2, H / 2];
  return (
    <div
      className="relative select-none"
      onMouseLeave={() => setHover(null)}
      onMouseMove={(e) => {
        const b = e.currentTarget.getBoundingClientRect();
        const t = ((e.clientX - b.left) / b.width) * W;
        let best = 0;
        pts.forEach((pt, i) => { if (Math.abs(pt[0] - t) < Math.abs(pts[best][0] - t)) best = i; });
        setHover(best);
      }}
    >
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-72 w-full" aria-label="Trafiku">
        <defs>
          <linearGradient id="tpArea" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#e21b42" stopOpacity=".28" />
            <stop offset="100%" stopColor="#e21b42" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((g) => (
          <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} stroke="currentColor" strokeOpacity=".08" strokeDasharray="4 6" vectorEffect="non-scaling-stroke" />
        ))}
        {rows.length > 1 && <path d={area} fill="url(#tpArea)" />}
        {rows.length > 1 && <path d={d} fill="none" stroke="#e21b42" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />}
        {rows.length === 1 && <rect x={W / 2 - 28} y={y(rows[0].views)} width="56" height={H - y(rows[0].views)} rx="8" fill="#e21b42" />}
        <line x1={hx} x2={hx} y1="0" y2={H} stroke="currentColor" strokeOpacity=".25" vectorEffect="non-scaling-stroke" />
      </svg>
      {r && (
        <>
          <span className="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-[#e21b42] bg-white shadow" style={{ left: `${(hx / W) * 100}%`, top: `${(hy / H) * 100}%` }} />
          <div className="pointer-events-none absolute -translate-x-1/2 -translate-y-[130%] whitespace-nowrap rounded-xl bg-gray-900 px-3 py-1.5 text-center text-white shadow-xl" style={{ left: `${Math.min(92, Math.max(8, (hx / W) * 100))}%`, top: `${(hy / H) * 100}%` }}>
            <p className="text-sm font-black">{formatNumber(r.views)} <span className="text-[11px] font-semibold text-white/60">lexime</span></p>
            <p className="text-[10px] text-white/60">{formatBucket(r.bucket, mode)}{hover === null ? " · kulmi" : ""} · {formatNumber(r.unique_visitors)} unikë</p>
          </div>
        </>
      )}
    </div>
  );
}

function Metric({
  label,
  value,
  detail,
}: {
  label: string;
  value: number | string;
  detail?: string;
}) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white shadow-sm p-5">
      <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
        {label}
      </p>
      <p className="mt-3 text-3xl font-black text-gray-900">
        {typeof value === "number" ? formatNumber(value) : value}
      </p>
      {detail && <p className="mt-2 text-xs text-gray-500">{detail}</p>}
    </div>
  );
}

function DataTable({
  title,
  rows,
  labelKeys,
  valueKeys,
  pretty,
  color = "#e21b42",
}: {
  title: string;
  rows: JsonRecord[];
  labelKeys: string[];
  valueKeys: string[];
  pretty?: (label: string) => string;
  color?: string;
}) {
  function getFirst(row: JsonRecord, keys: string[]) {
    for (const key of keys) {
      if (row[key] != null && row[key] !== "") return row[key];
    }
    return null;
  }

  return (
    <section className="rounded-2xl border border-gray-100 bg-white shadow-sm p-5">
      <h2 className="mb-5 text-lg font-bold text-gray-900">{title}</h2>

      {rows.length === 0 ? (
        <p className="text-sm text-gray-500">
          Nuk ka të dhëna për këtë periudhë.
        </p>
      ) : (
        <div className="space-y-3">
          {rows.slice(0, 12).map((row, index, all) => {
            const raw = str(getFirst(row, labelKeys)) || "E panjohur";
            const label = pretty ? pretty(raw) : raw;
            const value = num(getFirst(row, valueKeys));
            const total = all.reduce((t, x) => t + num(getFirst(x, valueKeys)), 0) || 1;
            const share = Math.round((value / total) * 100);

            return (
              <div
                key={`${label}-${index}`}
                title={raw}
                className="relative flex items-start justify-between gap-4 pb-3"
              >
                <div className="min-w-0">
                  <span className="mr-2 text-xs text-gray-500">
                    {index + 1}.
                  </span>
                  <span className="break-words text-sm text-gray-700">
                    {label}
                  </span>
                </div>
                <span className="shrink-0 text-right text-sm font-bold text-gray-900">
                  {formatNumber(value)}
                  <span className="ml-2 text-xs font-semibold text-gray-500">{share}%</span>
                </span>
                <span className="absolute inset-x-0 bottom-0 block h-[3px] rounded-full bg-gray-100"><span className="block h-full rounded-full" style={{ width: `${share}%`, background: color }} /></span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default function AdvancedAnalyticsPage() {
  const [preset, setPreset] = useState<Preset>("7");
  const [mode, setMode] = useState<TimelineMode>("day");
  const [customStart, setCustomStart] = useState(
    addDays(localParts(new Date()).date, -6)
  );
  const [customEnd, setCustomEnd] = useState(localParts(new Date()).date);

  const [clock, setClock] = useState(new Date());
  const [analytics, setAnalytics] = useState<JsonRecord>({});
  const [timeline, setTimeline] = useState<TimelineRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [titles, setTitles] = useState<Record<string, string>>({});
  // Krahasimi i drejte: sot deri tani kunder dje deri ne te njejten ore (SQL 32)
  const [same, setSame] = useState<{ views_today: number; views_yday: number; uniq_today: number; uniq_yday: number } | null>(null);
  useEffect(() => {
    supabase.rpc("get_overview").then(({ data, error }) => {
      if (!error && data) setSame(data as { views_today: number; views_yday: number; uniq_today: number; uniq_yday: number });
    });
  }, [clock]);

  const range = useMemo(
    () => getRange(preset, customStart, customEnd, clock),
    [preset, customStart, customEnd, clock]
  );

  const loadData = useCallback(async () => {
    if (range.start >= range.end) {
      setError("Data e fillimit duhet të jetë para datës së përfundimit.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        throw new Error("Duhet të identifikohesh si administrator.");
      }

      const periodDays = Math.max(
        1,
        Math.ceil(
          (range.end.getTime() - range.start.getTime()) /
            86_400_000
        )
      );

      const [summaryResult, timelineResult] = await Promise.all([
        supabase.rpc("get_advanced_analytics", {
          p_days: periodDays,
        }),
        supabase.rpc("get_analytics_timeline", {
          p_start: range.start.toISOString(),
          p_end: range.end.toISOString(),
          p_interval: mode,
          p_timezone: TIMEZONE,
        }),
      ]);

      if (summaryResult.error) {
        throw new Error(summaryResult.error.message);
      }

      if (timelineResult.error) {
        throw new Error(timelineResult.error.message);
      }

      setAnalytics(record(summaryResult.data));
      setTimeline(getTimelineRows(timelineResult.data));
      setUpdatedAt(new Date());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gabim gjatë ngarkimit të statistikave."
      );
    } finally {
      setLoading(false);
    }
  }, [range.start.getTime(), range.end.getTime(), mode]);

  useEffect(() => {
    const timer = window.setInterval(() => setClock(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const summary = record(analytics.summary);
  const allTime = record(analytics.all_time);
  const today = record(analytics.today);
  const yesterday = record(analytics.yesterday);

  const totalViews = num(
    allTime.views ??
      allTime.total_views ??
      summary.total_page_views ??
      analytics.total_page_views
  );

  const totalVisitors = num(
    allTime.unique_visitors ??
      summary.unique_visitors ??
      analytics.unique_visitors
  );

  const todayViews = num(
    today.views ?? today.total_views ?? analytics.views_today
  );

  const yesterdayViews = num(
    yesterday.views ??
      yesterday.total_views ??
      analytics.views_yesterday
  );

  const topPages = array(
    analytics.top_pages ?? analytics.pages
  );
  const topArticles = array(
    analytics.top_articles ?? analytics.articles
  );

  const dimensions = record(analytics.dimensions);

  const sources = array(
    dimensions.traffic_sources ??
      analytics.traffic_sources ??
      analytics.sources
  );

  const devices = array(
    dimensions.devices ?? analytics.devices
  );

  const countries = array(
    dimensions.countries ?? analytics.countries
  );

  const periodViews = timeline.reduce((t, x) => t + x.views, 0);
  const peak = timeline.reduce<TimelineRow | null>((b, x) => (!b || x.views > b.views ? x : b), null);
  const pageSlugs = topPages.map((x) => cleanPath(str(x.path ?? x.page)).replace(/^\/(article\/)?/, "").split("/")[0]).filter(Boolean).join(",");
  useEffect(() => {
    if (!pageSlugs) return;
    supabase
      .from("posts")
      .select("slug,title")
      .in("slug", pageSlugs.split(","))
      .then(({ data }) => {
        const m: Record<string, string> = {};
        for (const x of (data as { slug: string; title: string }[]) || []) m[x.slug] = x.title;
        setTitles(m);
      });
  }, [pageSlugs]);
  const pv = (x: JsonRecord) => num(x.views ?? x.total_views ?? x.count);
  const pagesTotal = topPages.reduce((t, x) => t + pv(x), 0) || 1;
  const editionRows = EDITIONS.map(([n, c, re]) => [n, c, topPages.filter((x) => re.test(cleanPath(str(x.path ?? x.page)))).reduce((t, x) => t + pv(x), 0)] as [string, string, number]);
  const articleViews = topPages.filter((x) => { const p = cleanPath(str(x.path ?? x.page)); return p !== "/" && !SECTION_NAMES.some(([re]) => re.test(p)) && !EDITIONS.some(([, , re]) => re.test(p)); }).reduce((t, x) => t + pv(x), 0);
  const homeViews = topPages.filter((x) => cleanPath(str(x.path ?? x.page)) === "/").reduce((t, x) => t + pv(x), 0);
  const srcTotal = sources.reduce((t, x) => t + pv(x), 0) || 1;
  const topSrc = sources[0];
  const mob = devices.find((d) => /mob/i.test(str(d.name ?? d.device_type ?? d.device)));
  const devTotal = devices.reduce((t, x) => t + pv(x), 0) || 1;
  const topArt = topPages.find((x) => { const p = cleanPath(str(x.path ?? x.page)); return p !== "/" && !SECTION_NAMES.some(([re]) => re.test(p)) && !EDITIONS.some(([, , re]) => re.test(p)); });
  const insights: string[] = [];
  if (same && same.views_yday >= 30) {
    const d = Math.round(((same.views_today - same.views_yday) / same.views_yday) * 100);
    insights.push(d >= 0 ? `📈 Sot ke ${formatNumber(same.views_today)} lexime – ${d}% më shumë se dje deri në këtë orë.` : `📉 Sot ke ${formatNumber(same.views_today)} lexime – ${Math.abs(d)}% më pak se dje deri në këtë orë. Posto një lajm praktik ose ndaje në Instagram.`);
  } else if (todayViews > 0) {
    insights.push(`📊 Sot deri tani: ${formatNumber(todayViews)} lexime (dje gjithë ditën: ${formatNumber(yesterdayViews)}).`);
  }
  if (topArt) insights.push(`🔥 Lajmi më i lexuar: „${pageLabel(str(topArt.path ?? topArt.page), titles)}“ me ${formatNumber(pv(topArt))} lexime. Shkruaj vazhdim ose temë të ngjashme.`);
  if (peak && peak.views > 0) insights.push(`⏰ Kulmi i trafikut: ${formatBucket(peak.bucket, mode)} (${formatNumber(peak.views)}). Publiko lajmet kryesore pak para kësaj kohe.`);
  if (topSrc) insights.push(`🧭 Shumica vijnë nga: ${SOURCE_NAMES[str(topSrc.name ?? topSrc.source ?? topSrc.traffic_source).toLowerCase()] || str(topSrc.name ?? topSrc.source ?? topSrc.traffic_source)} (${Math.round((pv(topSrc) / srcTotal) * 100)}%).`);
  if (mob) insights.push(`📱 ${Math.round((pv(mob) / devTotal) * 100)}% lexojnë nga telefoni – kontrollo çdo lajm edhe në telefon para publikimit.`);
  if (homeViews && articleViews) insights.push(homeViews > articleViews ? "🏠 Ballina merr më shumë se lajmet – lexuesit hyjnë, por pak klikojnë. Tituj dhe foto më tërheqëse ndihmojnë." : "📰 Lajmet lexohen më shumë se ballina – lexuesit vijnë drejt te lajmi (rrjete/Google). Mirë!");

  function exportCSV() {
    const lines = [
      ["Koha", "Shikime", "Vizitore unike"],
      ...timeline.map((row) => [
        row.bucket,
        String(row.views),
        String(row.unique_visitors),
      ]),
    ];

    const csv = lines
      .map((line) =>
        line
          .map((cell) => `"${cell.replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\r\n");

    const blob = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `tempulli-analytics-${preset}-${mode}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="min-h-screen px-4 py-8 text-gray-900 md:px-8">
      <div className="mx-auto max-w-[1600px]">
        <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link
              href="/admin"
              className="text-sm text-gray-600 hover:text-gray-900"
            >
              ← Kthehu te Dashboard
            </Link>

            <p className="mt-6 text-xs font-bold tracking-[0.25em] text-[#ed1941]">
              TEMPULLI 2.0
            </p>

            <h1 className="mt-2 text-3xl font-black md:text-5xl">
              Shikueshmëria
            </h1>

            <p className="mt-3 text-sm text-gray-500">
              Trafiku, vizitorët dhe performanca e portalit.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={exportCSV}
              disabled={timeline.length === 0}
              className="rounded-xl border border-gray-100 bg-white shadow-sm px-4 py-3 text-sm font-bold disabled:opacity-40"
            >
              Eksporto CSV
            </button>

            <button
              type="button"
              onClick={() => void loadData()}
              disabled={loading}
              className="rounded-xl border border-gray-100 bg-white shadow-sm px-4 py-3 text-sm font-bold disabled:opacity-50"
            >
              {loading ? "Duke ngarkuar..." : "↻ Rifresko"}
            </button>
          </div>
        </div>

        <section className="mb-7 rounded-2xl border border-gray-100 bg-white shadow-sm p-4 md:p-5">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ["today", "Sot"],
                ["yesterday", "Dje"],
                ["7", "7 ditë"],
                ["30", "30 ditë"],
                ["90", "90 ditë"],
                ["custom", "Data të caktuara"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => { setPreset(value); setMode(value === "today" || value === "yesterday" ? "hour" : "day"); }}
                className={`rounded-xl px-4 py-3 text-sm font-bold transition ${
                  preset === value
                    ? "bg-[#dc1940] text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {preset === "custom" && (
            <div className="mt-5 flex flex-wrap gap-4">
              <label className="flex flex-col gap-2 text-xs text-gray-500">
                Nga data
                <input
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="rounded-lg border border-gray-100 bg-gray-100 px-3 py-2 text-gray-900"
                />
              </label>

              <label className="flex flex-col gap-2 text-xs text-gray-500">
                Deri më
                <input
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="rounded-lg border border-gray-100 bg-gray-100 px-3 py-2 text-gray-900"
                />
              </label>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 pt-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-2 text-xs text-gray-500">
                Grupimi:
              </span>

              {(
                [
                  ["minute", "Minuta"],
                  ["hour", "Orë"],
                  ["day", "Ditë"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setMode(value)}
                  className={`rounded-lg px-4 py-2 text-sm font-bold ${
                    mode === value
                      ? "bg-gray-900 text-white"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <p className="text-xs text-gray-500">
              {range.label} · Ora lokale:{" "}
              {localParts(clock).time}
            </p>
          </div>
        </section>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Metric
            label="Shikime në periudhë"
            value={periodViews}
            detail={`${range.label} · gjithsej që nga fillimi: ${formatNumber(totalViews)}`}
          />
          <Metric
            label="Vizitorë unikë"
            value={same ? same.uniq_today : totalVisitors}
            detail={same ? `Sot · dje deri në këtë orë: ${formatNumber(same.uniq_yday)}` : "Që nga fillimi"}
          />
          <Metric
            label="Shikime sot"
            value={same ? same.views_today : todayViews}
            detail="Nga ora 00:00 deri tani"
          />
          <Metric
            label="Dje deri në këtë orë"
            value={same ? same.views_yday : yesterdayViews}
            detail={same ? `Dje gjithë ditën: ${formatNumber(yesterdayViews)}` : "Dje gjithë ditën"}
          />
        </div>

        <div className="mb-7 grid gap-4 lg:grid-cols-3">
          <section className="rounded-2xl border border-gray-100 bg-white shadow-sm p-5 lg:col-span-2">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold">Çka po ndodh – shpjegimi</h2>
              <span className="flex items-center gap-2 text-xs font-bold text-green-600"><span className="h-2 w-2 animate-pulse rounded-full bg-green-500" />Live · rifreskohet çdo minutë</span>
            </div>
            {insights.length === 0 ? (
              <p className="text-sm text-gray-500">{loading ? "Duke analizuar…" : "Ende s’ka mjaft të dhëna për analizë."}</p>
            ) : (
              <ul className="space-y-2.5">
                {insights.map((t) => (
                  <li key={t} className="rounded-xl bg-gray-50 px-4 py-3 text-[15px] leading-snug text-gray-800">{t}</li>
                ))}
              </ul>
            )}
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-gray-50 p-3"><p className="text-xs text-gray-500">Shikime në periudhë</p><p className="text-xl font-black">{formatNumber(periodViews)}</p></div>
              <div className="rounded-xl bg-gray-50 p-3"><p className="text-xs text-gray-500">Mesatarja për {mode === "day" ? "ditë" : mode === "hour" ? "orë" : "minutë"}</p><p className="text-xl font-black">{formatNumber(Math.round(periodViews / Math.max(1, timeline.length)))}</p></div>
              <div className="rounded-xl bg-gray-50 p-3"><p className="text-xs text-gray-500">Kulmi</p><p className="text-xl font-black">{peak ? formatNumber(peak.views) : "—"}</p></div>
            </div>
          </section>
          <section className="rounded-2xl border border-gray-100 bg-white shadow-sm p-5">
            <h2 className="mb-4 text-lg font-bold">Ku lexojnë</h2>
            {[["Ballina", "#e21b42", homeViews] as [string, string, number], ["Lajmet", "#f97316", articleViews] as [string, string, number], ...editionRows].map(([n, c, v]) => (
              <div key={n} className="mb-3">
                <div className="flex justify-between text-sm"><span className="font-semibold">{n}</span><span className="font-bold">{formatNumber(v)} <span className="text-xs text-gray-500">{Math.round((v / pagesTotal) * 100)}%</span></span></div>
                <div className="mt-1 h-2 rounded-full bg-gray-100"><div className="h-2 rounded-full" style={{ width: `${Math.round((v / pagesTotal) * 100)}%`, background: c }} /></div>
              </div>
            ))}
            <p className="mt-2 text-[11px] text-gray-500">Llogaritur nga faqet më të vizituara të periudhës.</p>
          </section>
        </div>

        <section className="mb-7 rounded-2xl border border-gray-100 bg-white shadow-sm p-5">
          <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">
                Trafiku sipas {mode === "minute" ? "minutave" : mode === "hour" ? "orëve" : "ditëve"}
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                {range.label} · Zona kohore: {TIMEZONE}
              </p>
            </div>

            <p className="text-xs text-gray-500">
              {updatedAt
                ? `Përditësuar: ${localParts(updatedAt).time}`
                : "Duke pritur të dhënat"}
            </p>
          </div>

          {timeline.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-sm text-gray-500">
              {loading
                ? "Duke ngarkuar grafikun..."
                : "Nuk ka të dhëna për këtë interval."}
            </div>
          ) : (
            <>
              <TrafficChart rows={timeline} mode={mode} />
              <div className="mt-3 flex justify-between gap-4 text-xs text-gray-500">
                <span>
                  {formatBucket(timeline[0].bucket, mode)}
                </span>
                <span>
                  {formatBucket(
                    timeline[timeline.length - 1].bucket,
                    mode
                  )}
                </span>
              </div>
            </>
          )}
        </section>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <DataTable
            title="Faqet më të vizituara"
            rows={topPages}
            labelKeys={["path", "page", "title"]}
            valueKeys={["views", "total_views", "count"]}
            pretty={(l) => pageLabel(l, titles)}
          />

          <DataTable
            title="Artikujt më të lexuar"
            rows={topArticles}
            labelKeys={["title", "name", "path"]}
            valueKeys={["views", "total_views", "count"]}
          />

          <DataTable
            title="Burimet e trafikut"
            rows={sources}
            labelKeys={["name", "source", "traffic_source"]}
            valueKeys={["views", "total_views", "count"]}
            pretty={(l) => SOURCE_NAMES[l.toLowerCase()] || l}
            color="#3b82f6"
          />

          <DataTable
            title="Pajisjet"
            rows={devices}
            labelKeys={["name", "device_type", "device"]}
            valueKeys={["views", "total_views", "count"]}
            pretty={(l) => DEVICE_NAMES[l.toLowerCase()] || l}
            color="#22a35a"
          />

          <DataTable
            title="Shtetet"
            rows={countries}
            labelKeys={["name", "country"]}
            valueKeys={["views", "total_views", "count"]}
            color="#a855f7"
          />
        </div>

        <p className="mt-8 text-xs leading-6 text-gray-500">
          Shënim: Grafiku përdor intervalin e saktë të zgjedhur.
          Kartelat përmbledhëse dhe tabelat e tjera përdorin
          funksionin ekzistues get_advanced_analytics, i cili
          përmbledh të dhënat sipas ditëve. Statistikat varen
          nga vizitat që janë regjistruar realisht në databazë.
        </p>
      </div>
    </main>
  );
}

