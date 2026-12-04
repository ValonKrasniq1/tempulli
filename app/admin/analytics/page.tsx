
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
    <div className="rounded-2xl border border-white/10 bg-[#17191d] p-5">
      <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
        {label}
      </p>
      <p className="mt-3 text-3xl font-black text-white">
        {typeof value === "number" ? formatNumber(value) : value}
      </p>
      {detail && <p className="mt-2 text-xs text-gray-400">{detail}</p>}
    </div>
  );
}

function DataTable({
  title,
  rows,
  labelKeys,
  valueKeys,
}: {
  title: string;
  rows: JsonRecord[];
  labelKeys: string[];
  valueKeys: string[];
}) {
  function getFirst(row: JsonRecord, keys: string[]) {
    for (const key of keys) {
      if (row[key] != null && row[key] !== "") return row[key];
    }
    return null;
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-[#17191d] p-5">
      <h2 className="mb-5 text-lg font-bold text-white">{title}</h2>

      {rows.length === 0 ? (
        <p className="text-sm text-gray-400">
          Nuk ka të dhëna për këtë periudhë.
        </p>
      ) : (
        <div className="space-y-3">
          {rows.slice(0, 12).map((row, index) => {
            const label = str(getFirst(row, labelKeys)) || "E panjohur";
            const value = num(getFirst(row, valueKeys));

            return (
              <div
                key={`${label}-${index}`}
                className="flex items-start justify-between gap-4 border-b border-white/10 pb-3 last:border-0"
              >
                <div className="min-w-0">
                  <span className="mr-2 text-xs text-gray-500">
                    {index + 1}.
                  </span>
                  <span className="break-words text-sm text-gray-200">
                    {label}
                  </span>
                </div>
                <span className="shrink-0 text-sm font-bold text-white">
                  {formatNumber(value)}
                </span>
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

  const maxViews = Math.max(1, ...timeline.map((row) => row.views));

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
    <main className="min-h-screen bg-[#0b0c0e] px-4 py-8 text-white md:px-8">
      <div className="mx-auto max-w-[1600px]">
        <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link
              href="/admin"
              className="text-sm text-gray-300 hover:text-white"
            >
              ← Kthehu te Dashboard
            </Link>

            <p className="mt-6 text-xs font-bold tracking-[0.25em] text-[#ed1941]">
              TEMPULLI 2.0
            </p>

            <h1 className="mt-2 text-3xl font-black md:text-5xl">
              Advanced Analytics
            </h1>

            <p className="mt-3 text-sm text-gray-400">
              Trafiku, vizitorët dhe performanca e portalit.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={exportCSV}
              disabled={timeline.length === 0}
              className="rounded-xl border border-white/10 bg-[#17191d] px-4 py-3 text-sm font-bold disabled:opacity-40"
            >
              Eksporto CSV
            </button>

            <button
              type="button"
              onClick={() => void loadData()}
              disabled={loading}
              className="rounded-xl border border-white/10 bg-[#17191d] px-4 py-3 text-sm font-bold disabled:opacity-50"
            >
              {loading ? "Duke ngarkuar..." : "↻ Rifresko"}
            </button>
          </div>
        </div>

        <section className="mb-7 rounded-2xl border border-white/10 bg-[#17191d] p-4 md:p-5">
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
                onClick={() => setPreset(value)}
                className={`rounded-xl px-4 py-3 text-sm font-bold transition ${
                  preset === value
                    ? "bg-[#dc1940] text-white"
                    : "bg-[#0b0c0e] text-gray-300 hover:bg-white/10"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {preset === "custom" && (
            <div className="mt-5 flex flex-wrap gap-4">
              <label className="flex flex-col gap-2 text-xs text-gray-400">
                Nga data
                <input
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="rounded-lg border border-white/10 bg-[#0b0c0e] px-3 py-2 text-white"
                />
              </label>

              <label className="flex flex-col gap-2 text-xs text-gray-400">
                Deri më
                <input
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="rounded-lg border border-white/10 bg-[#0b0c0e] px-3 py-2 text-white"
                />
              </label>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-2 text-xs text-gray-400">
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
                      ? "bg-white text-black"
                      : "bg-[#0b0c0e] text-gray-300"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <p className="text-xs text-gray-400">
              {range.label} · Ora lokale:{" "}
              {localParts(clock).time}
            </p>
          </div>
        </section>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Metric
            label="Shikime gjithsej"
            value={totalViews}
            detail="Të gjitha periudhat"
          />
          <Metric
            label="Vizitorë unikë"
            value={totalVisitors}
            detail="Sipas të dhënave të regjistruara"
          />
          <Metric
            label="Shikime sot"
            value={todayViews}
            detail="Dita aktuale"
          />
          <Metric
            label="Shikime dje"
            value={yesterdayViews}
            detail="Dita paraprake"
          />
        </div>

        <section className="mb-7 rounded-2xl border border-white/10 bg-[#17191d] p-5">
          <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">
                Trafiku sipas {mode === "minute" ? "minutave" : mode === "hour" ? "orëve" : "ditëve"}
              </h2>
              <p className="mt-1 text-xs text-gray-400">
                {range.label} · Zona kohore: {TIMEZONE}
              </p>
            </div>

            <p className="text-xs text-gray-400">
              {updatedAt
                ? `Përditësuar: ${localParts(updatedAt).time}`
                : "Duke pritur të dhënat"}
            </p>
          </div>

          {timeline.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-sm text-gray-400">
              {loading
                ? "Duke ngarkuar grafikun..."
                : "Nuk ka të dhëna për këtë interval."}
            </div>
          ) : (
            <>
              <div className="overflow-x-auto pb-3">
                <div
                  className="flex h-72 items-end gap-1 border-b border-white/10"
                  style={{
                    minWidth: Math.max(650, timeline.length * 19),
                  }}
                >
                  {timeline.map((row, index) => (
                    <div
                      key={`${row.bucket}-${index}`}
                      title={`${formatBucket(row.bucket, mode)} | ${row.views} shikime | ${row.unique_visitors} vizitorë unikë`}
                      className="group relative flex h-full min-w-[10px] flex-1 items-end"
                    >
                      <div
                        className="w-full rounded-t bg-[#e21b42] transition hover:bg-[#ff5574]"
                        style={{
                          height: `${Math.max(
                            row.views > 0 ? 2 : 0,
                            (row.views / maxViews) * 100
                          )}%`,
                        }}
                      />

                      <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden w-max max-w-[230px] -translate-x-1/2 rounded-lg border border-white/10 bg-black p-3 text-xs shadow-xl group-hover:block">
                        <p className="font-bold">
                          {formatBucket(row.bucket, mode)}
                        </p>
                        <p className="mt-1">
                          {formatNumber(row.views)} shikime
                        </p>
                        <p>
                          {formatNumber(row.unique_visitors)} vizitorë unikë
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-3 flex justify-between gap-4 text-xs text-gray-400">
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
          />

          <DataTable
            title="Pajisjet"
            rows={devices}
            labelKeys={["name", "device_type", "device"]}
            valueKeys={["views", "total_views", "count"]}
          />

          <DataTable
            title="Shtetet"
            rows={countries}
            labelKeys={["name", "country"]}
            valueKeys={["views", "total_views", "count"]}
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

