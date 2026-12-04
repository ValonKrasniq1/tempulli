"use client";

import TempulliLogo from "../TempulliLogo";
import { formatNumber, ctr } from "../../lib/bannerStatus";
import { getAdPosition } from "../../lib/adPositions";

export type AdReport = {
  banner: {
    id: number;
    title: string;
    position: string;
    image_url: string | null;
    link_url: string | null;
    client_name: string | null;
    is_active: boolean;
    start_date: string | null;
    end_date: string | null;
  };
  from: string;
  to: string;
  generated_at: string;
  stats: {
    impressions: number;
    clicks: number;
    reach: number;
    daily: { day: string; impressions: number; clicks: number }[];
    devices: { device: string; impressions: number; clicks: number }[];
    hours: { hour: number; impressions: number }[];
    pages: { path: string; impressions: number }[];
  };
};

const RED = "#D41C3D";

function fmtDate(value: string | null, withTime = false) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("sq-AL", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(new Date(value));
}

function shortDay(value: string) {
  const d = new Date(value + "T12:00:00");
  return new Intl.DateTimeFormat("sq-AL", { day: "2-digit", month: "2-digit" }).format(d);
}

function compact(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(".", ",")}M`;
  if (n >= 10_000) return `${Math.round(n / 1000)}K`;
  if (n >= 1_000) return `${(n / 1000).toFixed(1).replace(".", ",")}K`;
  return String(n);
}

function pageLabel(path: string) {
  if (!path || path === "/") return "Ballina";
  const parts = path.split("/").filter(Boolean);
  if (parts[0] === "article" && parts[1]) {
    const words = decodeURIComponent(parts[1]).replace(/-/g, " ");
    return `Lajm: ${words.charAt(0).toUpperCase()}${words.slice(1)}`;
  }
  if (parts[0] === "category" && parts[1]) return `Kategoria: ${decodeURIComponent(parts[1])}`;
  return decodeURIComponent(path);
}

const DEVICE_LABEL: Record<string, string> = {
  mobile: "Telefon",
  desktop: "Kompjuter",
  tablet: "Tablet",
  tjeter: "Të tjera",
};

/* ---------- Grafiku ditor (SVG, pa librari) ---------- */
function DailyChart({ data }: { data: AdReport["stats"]["daily"] }) {
  const W = 880;
  const H = 260;
  const pad = { l: 44, r: 16, t: 16, b: 34 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const maxI = Math.max(1, ...data.map((d) => d.impressions));
  const maxC = Math.max(1, ...data.map((d) => d.clicks));
  const n = Math.max(1, data.length - 1);
  const x = (i: number) => pad.l + (data.length === 1 ? iw / 2 : (i / n) * iw);
  const yI = (v: number) => pad.t + ih - (v / maxI) * ih;
  const yC = (v: number) => pad.t + ih - (v / maxC) * ih;

  const line = data.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${yI(d.impressions).toFixed(1)}`).join(" ");
  const area = data.length
    ? `${line} L${x(data.length - 1).toFixed(1)},${pad.t + ih} L${x(0).toFixed(1)},${pad.t + ih} Z`
    : "";
  const clickLine = data.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${yC(d.clicks).toFixed(1)}`).join(" ");
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const labelEvery = Math.max(1, Math.ceil(data.length / 8));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Shfaqjet dhe klikimet sipas ditëve">
      <defs>
        <linearGradient id="tpArea" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={RED} stopOpacity="0.28" />
          <stop offset="100%" stopColor={RED} stopOpacity="0" />
        </linearGradient>
      </defs>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={pad.l} x2={W - pad.r} y1={pad.t + ih * (1 - t)} y2={pad.t + ih * (1 - t)} stroke="#eceef1" />
          <text x={pad.l - 8} y={pad.t + ih * (1 - t) + 4} textAnchor="end" fontSize="11" fill="#9aa0a8">
            {compact(Math.round(maxI * t))}
          </text>
        </g>
      ))}
      {area && <path d={area} fill="url(#tpArea)" />}
      {line && <path d={line} fill="none" stroke={RED} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />}
      {clickLine && (
        <path d={clickLine} fill="none" stroke="#111827" strokeWidth="1.75" strokeDasharray="5 5" strokeLinejoin="round" />
      )}
      {data.map((d, i) =>
        i % labelEvery === 0 || i === data.length - 1 ? (
          <text key={d.day} x={x(i)} y={H - 10} textAnchor="middle" fontSize="11" fill="#9aa0a8">
            {shortDay(d.day)}
          </text>
        ) : null
      )}
      {data.length <= 31 &&
        data.map((d, i) => (
          <circle key={d.day} cx={x(i)} cy={yI(d.impressions)} r="3" fill="#fff" stroke={RED} strokeWidth="2">
            <title>{`${shortDay(d.day)}: ${formatNumber(d.impressions)} shfaqje, ${formatNumber(d.clicks)} klikime`}</title>
          </circle>
        ))}
    </svg>
  );
}

/* ---------- Oret ---------- */
function HoursChart({ data }: { data: AdReport["stats"]["hours"] }) {
  const byHour = Array.from({ length: 24 }, (_, h) => data.find((d) => d.hour === h)?.impressions || 0);
  const max = Math.max(1, ...byHour);
  const peak = byHour.indexOf(Math.max(...byHour));
  return (
    <div>
      <div className="flex h-32 items-end gap-[3px]">
        {byHour.map((v, h) => (
          <div key={h} className="group relative flex-1">
            <div
              className="w-full rounded-t-sm transition-colors"
              style={{ height: `${Math.max(3, (v / max) * 128)}px`, background: h === peak && v > 0 ? RED : "#e5e7eb" }}
              title={`${String(h).padStart(2, "0")}:00 – ${formatNumber(v)} shfaqje`}
            />
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-[10px] font-semibold text-gray-400">
        <span>00</span><span>06</span><span>12</span><span>18</span><span>23</span>
      </div>
      {byHour[peak] > 0 && (
        <p className="mt-3 text-sm text-gray-600">
          Ora më e fortë: <b className="text-gray-900">{String(peak).padStart(2, "0")}:00 – {String((peak + 1) % 24).padStart(2, "0")}:00</b>
        </p>
      )}
    </div>
  );
}

export default function AdReportView({
  report,
  toolbar,
}: {
  report: AdReport;
  /** Butonat shtese (p.sh. ne admin: zgjedhja e periudhes, linku per klientin) */
  toolbar?: React.ReactNode;
}) {
  const { banner, stats } = report;
  const impressions = Number(stats.impressions) || 0;
  const clicks = Number(stats.clicks) || 0;
  const reach = Number(stats.reach) || 0;
  const frequency = reach ? (impressions / reach).toFixed(1).replace(".", ",") : "0";
  const devices = [...stats.devices].sort((a, b) => b.impressions - a.impressions);
  const devTotal = devices.reduce((s, d) => s + d.impressions, 0) || 1;
  const position = getAdPosition(banner.position);
  const live =
    banner.is_active &&
    (!banner.end_date || new Date(banner.end_date) > new Date()) &&
    (!banner.start_date || new Date(banner.start_date) <= new Date());
  const days = stats.daily.length;
  const bestDay = [...stats.daily].sort((a, b) => b.impressions - a.impressions)[0];

  return (
    <div className="tp-light tp-report min-h-screen bg-[#f4f5f7] pb-16 text-gray-900 [print-color-adjust:exact] [-webkit-print-color-adjust:exact]">
      {/* KOKA */}
      <header className="bg-[#0B0D0F] text-white">
        <div className="mx-auto max-w-[1100px] px-5 pb-10 pt-6 sm:px-8">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <TempulliLogo size={30} showName={false} />
              <span className="text-xl font-black tracking-tight text-white">
                TEMPULLI<span style={{ color: RED }}>.</span>
              </span>
              <span className="ml-2 hidden rounded-full border border-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white/70 sm:inline">
                Raport reklamimi
              </span>
            </div>
            {live ? (
              <span className="inline-flex items-center gap-2 rounded-full bg-green-500/15 px-3 py-1 text-xs font-extrabold text-green-400">
                <span className="h-2 w-2 animate-pulse rounded-full bg-green-400" /> LIVE
              </span>
            ) : (
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-extrabold text-white/70">Fushata e përfunduar</span>
            )}
          </div>

          <div className="mt-9 grid items-end gap-8 lg:grid-cols-[1fr_380px]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: "#ff6b84" }}>
                {banner.client_name || "Fushata reklamuese"}
              </p>
              <h1 className="mt-2 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-[42px]">
                {banner.title}
              </h1>
              <p className="mt-3 text-sm text-white/60">
                {fmtDate(report.from)} – {fmtDate(report.to)} · {days} {days === 1 ? "ditë" : "ditë"} · Pozicioni: {position.title}
              </p>
            </div>
            {banner.image_url && (
              <div className="overflow-hidden rounded-xl border border-white/10 bg-white/5 p-2">
                <img src={banner.image_url} alt={banner.title} className="max-h-40 w-full rounded-lg object-contain" />
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto -mt-6 max-w-[1100px] space-y-6 px-5 sm:px-8">
        {toolbar && <div className="no-print">{toolbar}</div>}

        {/* KPI */}
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: "Shfaqje", value: formatNumber(impressions), sub: "herë që baneri u pa realisht" },
            { label: "Lexues unikë", value: formatNumber(reach), sub: `mesatarisht ${frequency}× për lexues` },
            { label: "Klikime", value: formatNumber(clicks), sub: "vizita drejt klientit" },
            { label: "CTR", value: ctr(clicks, impressions), sub: "klikime / shfaqje" },
          ].map((k, i) => (
            <div key={k.label} className={`rounded-2xl bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,.04),0_8px_24px_-12px_rgba(0,0,0,.12)] ${i === 0 ? "ring-2 ring-[#D41C3D]/15" : ""}`}>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-gray-400">{k.label}</p>
              <p className="mt-1.5 text-3xl font-extrabold tabular-nums tracking-tight sm:text-4xl" style={i === 0 ? { color: RED } : undefined}>
                {k.value}
              </p>
              <p className="mt-1 text-xs font-medium text-gray-500">{k.sub}</p>
            </div>
          ))}
        </section>

        {/* GRAFIKU */}
        <section className="rounded-2xl bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold">Performanca sipas ditëve</h2>
              {bestDay && bestDay.impressions > 0 && (
                <p className="text-sm text-gray-500">
                  Dita më e mirë: <b className="text-gray-800">{shortDay(bestDay.day)}</b> me {formatNumber(bestDay.impressions)} shfaqje
                </p>
              )}
            </div>
            <div className="flex items-center gap-4 text-xs font-bold text-gray-500">
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-5 rounded-sm" style={{ background: RED }} />Shfaqje</span>
              <span className="flex items-center gap-1.5"><span className="h-0 w-5 border-t-2 border-dashed border-gray-900" />Klikime</span>
            </div>
          </div>
          {impressions > 0 ? (
            <DailyChart data={stats.daily} />
          ) : (
            <div className="flex h-48 items-center justify-center rounded-xl bg-gray-50 text-sm font-semibold text-gray-400">
              Të dhënat do të shfaqen sapo baneri të fillojë të shihet.
            </div>
          )}
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* PAJISJET */}
          <section className="rounded-2xl bg-white p-5 shadow-sm sm:p-7">
            <h2 className="mb-5 text-lg font-extrabold">Ku u pa baneri</h2>
            <div className="space-y-4">
              {(devices.length ? devices : [{ device: "mobile", impressions: 0, clicks: 0 }]).map((d) => {
                const pct = Math.round((d.impressions / devTotal) * 100);
                return (
                  <div key={d.device}>
                    <div className="mb-1.5 flex items-baseline justify-between text-sm">
                      <span className="font-bold">{DEVICE_LABEL[d.device] || d.device}</span>
                      <span className="tabular-nums text-gray-500">
                        <b className="text-gray-900">{pct}%</b> · {formatNumber(d.impressions)} shfaqje · {formatNumber(d.clicks)} klikime
                      </span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, background: RED }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ORET */}
          <section className="rounded-2xl bg-white p-5 shadow-sm sm:p-7">
            <h2 className="mb-5 text-lg font-extrabold">Orët kur lexuesit e panë</h2>
            <HoursChart data={stats.hours} />
          </section>
        </div>

        {/* FAQET */}
        {stats.pages.length > 0 && (
          <section className="rounded-2xl bg-white p-5 shadow-sm sm:p-7">
            <h2 className="mb-4 text-lg font-extrabold">Faqet ku baneri u pa më shumë</h2>
            <ol className="divide-y divide-gray-100">
              {stats.pages.map((p, i) => (
                <li key={p.path} className="flex items-center gap-4 py-3 text-sm">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-extrabold text-gray-500">
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1 truncate font-semibold">{pageLabel(p.path)}</span>
                  <span className="shrink-0 tabular-nums font-bold text-gray-700">{formatNumber(p.impressions)}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* SHENIME */}
        <footer className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white/60 p-5 text-xs leading-relaxed text-gray-500 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <p className="max-w-2xl">
            <b className="text-gray-700">Si matet:</b> një <i>shfaqje</i> numërohet vetëm kur të paktën 50% e banerit është në ekranin e lexuesit për
            të paktën 1 sekondë (standardi i industrisë për reklama të dukshme). <i>Lexues unikë</i> numërohen me një identifikues anonim, pa të dhëna personale.
            Të dhënat përditësohen në kohë reale. Gjeneruar më {fmtDate(report.generated_at, true)}.
          </p>
          <div className="no-print flex shrink-0 gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-xl bg-gray-950 px-4 py-2.5 text-sm font-extrabold text-white hover:bg-[#D41C3D]"
            >
              ⬇ Shkarko PDF
            </button>
          </div>
        </footer>

        <p className="text-center text-xs font-semibold text-gray-400">
          tempulli.info · Lajme, zhvillime dhe histori nga Kosova dhe bota
        </p>
      </main>
    </div>
  );
}
