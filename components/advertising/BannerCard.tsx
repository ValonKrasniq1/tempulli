"use client";

import Link from "next/link";
import { getBannerStatus, formatNumber, ctr } from "../../lib/bannerStatus";

import LineIcon from "../LineIcon";
type Banner = {
  id: number;
  title: string;
  position: string;
  image_url: string | null;
  mobile_image_url?: string | null;
  link_url: string | null;
  is_active: boolean;
  is_exclusive: boolean;
  duration_seconds: number;
  sort_order: number;
  desktop_height: number;
  mobile_height: number;
  start_date: string | null;
  end_date: string | null;
  client_name?: string | null;
};

export type BannerStats = {
  impressions: number;
  clicks: number;
  impressions_7d: number;
  clicks_7d: number;
};

type Props = {
  banner: Banner;
  stats?: BannerStats | null;
  busy?: boolean;
  onEdit: (banner: Banner) => void;
  onDelete: (banner: Banner) => void;
  onToggleActive: (banner: Banner) => void;
  onToggleExclusive: (banner: Banner) => void;
};

function formatDate(date: string | null) {
  if (!date) return "Pa kufizim";
  return new Intl.DateTimeFormat("sq-AL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

/** Shiriti i progresit te fushates (sa ka kaluar nga afati). */
function campaignProgress(banner: Banner) {
  if (!banner.start_date || !banner.end_date) return null;
  const s = new Date(banner.start_date).getTime();
  const e = new Date(banner.end_date).getTime();
  if (e <= s) return null;
  return Math.min(100, Math.max(0, ((Date.now() - s) / (e - s)) * 100));
}

export type { Banner };

export default function BannerCard({
  banner,
  stats,
  busy = false,
  onEdit,
  onDelete,
  onToggleActive,
  onToggleExclusive,
}: Props) {
  const status = getBannerStatus(banner);
  const progress = campaignProgress(banner);

  return (
    <article
      className={`overflow-hidden rounded-2xl border bg-white shadow-sm transition hover:shadow-md ${
        status.expiringSoon ? "border-amber-300 ring-2 ring-amber-100" : "border-gray-200"
      }`}
    >
      {status.expiringSoon && (
        <div className="flex items-center gap-2 bg-amber-50 px-5 py-2.5 text-sm font-bold text-amber-800">
          <span><LineIcon name="alert" /></span>
          Ky baner skadon së shpejti – kontakto klientin për vazhdim të fushatës.
        </div>
      )}

      <div className="grid gap-0 lg:grid-cols-[300px_1fr]">
        {/* Foto */}
        <div className="relative min-h-52 overflow-hidden bg-[repeating-conic-gradient(#f3f4f6_0%_25%,#ffffff_0%_50%)] bg-[length:16px_16px]">
          {banner.image_url ? (
            <img
              src={banner.image_url}
              alt={banner.title || "Reklamë"}
              className="h-full min-h-52 w-full object-contain p-3"
            />
          ) : (
            <div className="flex min-h-52 items-center justify-center px-6 text-center text-sm font-bold text-gray-400">
              Nuk ka fotografi
            </div>
          )}

          <div className="absolute left-3 top-3 flex flex-wrap gap-2">
            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold shadow-sm ring-1 ${status.badge}`}>
              <span className={`h-2 w-2 rounded-full ${status.dot} ${status.key === "active" ? "animate-pulse" : ""}`} />
              {status.label}
            </span>
            {banner.is_exclusive && (
              <span className="rounded-full bg-amber-400 px-3 py-1 text-xs font-extrabold text-amber-950 shadow-sm">
                ★ Exclusive
              </span>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="flex min-w-0 flex-col">
          <div className="flex-1 p-5 sm:p-6">
            <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
              <div className="min-w-0">
                <p className="mb-1 text-xs font-extrabold uppercase tracking-wide text-[#d41c3d]">
                  {banner.client_name || "Pa klient"} · Renditja #{banner.sort_order}
                </p>
                <h3 className="break-words text-xl font-extrabold text-gray-950">{banner.title}</h3>
                {banner.link_url ? (
                  <a
                    href={banner.link_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 block truncate text-sm font-semibold text-blue-600 hover:underline"
                  >
                    {banner.link_url}
                  </a>
                ) : (
                  <p className="mt-1.5 text-sm font-medium text-gray-400">Pa link</p>
                )}
              </div>

              {status.timing && (
                <span
                  className={`w-fit shrink-0 rounded-full px-3 py-1 text-xs font-extrabold ring-1 ${status.badge}`}
                >
                  {status.timing}
                </span>
              )}
            </div>

            {/* Statistikat */}
            <div className="mt-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
              <Kpi label="Shfaqje" value={stats ? formatNumber(stats.impressions) : "—"} sub={stats ? `+${formatNumber(stats.impressions_7d)} këtë javë` : undefined} />
              <Kpi label="Klikime" value={stats ? formatNumber(stats.clicks) : "—"} sub={stats ? `+${formatNumber(stats.clicks_7d)} këtë javë` : undefined} />
              <Kpi label="CTR" value={stats ? ctr(stats.clicks, stats.impressions) : "—"} sub="klikime / shfaqje" />
              <Kpi label="Rotacioni" value={banner.is_exclusive ? "Vetëm ky" : `${banner.duration_seconds}s`} sub={banner.is_exclusive ? "Exclusive" : "me banerët e tjerë"} />
            </div>

            {/* Afati */}
            <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-gray-500">
                <span>Nga: <span className="text-gray-800">{formatDate(banner.start_date)}</span></span>
                <span>Deri: <span className="text-gray-800">{formatDate(banner.end_date)}</span></span>
              </div>
              {progress !== null && (
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-gray-200">
                  <div
                    className={`h-full rounded-full ${status.expiringSoon ? "bg-amber-500" : status.key === "expired" ? "bg-gray-400" : "bg-[#d41c3d]"}`}
                    style={{ width: `${progress}%` }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Veprimet */}
          <div className="flex flex-col gap-2.5 border-t border-gray-100 bg-gray-50 p-4 sm:flex-row sm:flex-wrap sm:items-center">
            <Link
              href={`/admin/advertising/raport/${banner.id}`}
              className="rounded-xl bg-gray-950 px-4 py-2.5 text-center text-sm font-extrabold text-white transition hover:bg-[#d41c3d]"
            >
              <LineIcon name="chart" /> Raporti
            </Link>

            <button
              type="button"
              onClick={() => onToggleActive(banner)}
              disabled={busy}
              className={`rounded-xl px-4 py-2.5 text-sm font-extrabold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                banner.is_active
                  ? "border border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
                  : "bg-green-600 text-white hover:bg-green-700"
              }`}
            >
              {banner.is_active ? "Fike" : "Ndize"}
            </button>

            <button
              type="button"
              onClick={() => onToggleExclusive(banner)}
              disabled={busy}
              className={`rounded-xl px-4 py-2.5 text-sm font-extrabold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                banner.is_exclusive
                  ? "bg-amber-400 text-amber-950 hover:bg-amber-500"
                  : "border border-amber-300 bg-white text-amber-700 hover:bg-amber-50"
              }`}
            >
              {banner.is_exclusive ? "Hiqe Exclusive" : "Bëje Exclusive"}
            </button>

            <button
              type="button"
              onClick={() => onEdit(banner)}
              disabled={busy}
              className="rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-extrabold text-gray-800 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Ndrysho
            </button>

            <button
              type="button"
              onClick={() => onDelete(banner)}
              disabled={busy}
              className="rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-extrabold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 sm:ml-auto"
            >
              Fshije
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

function Kpi({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-3">
      <p className="text-[11px] font-extrabold uppercase tracking-wide text-gray-400">{label}</p>
      <p className="mt-0.5 text-xl font-extrabold tabular-nums text-gray-900">{value}</p>
      {sub && <p className="text-[11px] font-semibold text-gray-400">{sub}</p>}
    </div>
  );
}
