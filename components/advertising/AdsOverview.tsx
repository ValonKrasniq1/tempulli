"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import { getBannerStatus, type BannerStatusKey } from "../../lib/bannerStatus";
import { getAdPosition } from "../../lib/adPositions";

import LineIcon from "../LineIcon";
type Row = {
  id: number;
  title: string;
  position: string;
  client_name?: string | null;
  is_active: boolean;
  start_date: string | null;
  end_date: string | null;
};

/** Pasqyra lart ne "Advertising": sa banera jane aktive dhe cilat kerkojne vemendje. */
export default function AdsOverview() {
  const [rows, setRows] = useState<Row[] | null>(null);

  useEffect(() => {
    supabase
      .from("ad_banners")
      .select("*")
      .then(({ data }) => setRows((data as Row[]) || []));
  }, []);

  if (!rows) {
    return <div className="h-28 animate-pulse rounded-2xl bg-white shadow-sm" />;
  }

  const withStatus = rows.map((r) => ({ ...r, status: getBannerStatus(r) }));
  const count = (k: BannerStatusKey) => withStatus.filter((r) => r.status.key === k).length;
  const soon = withStatus
    .filter((r) => r.status.expiringSoon)
    .sort((a, b) => (a.status.daysLeft ?? 0) - (b.status.daysLeft ?? 0));

  const tiles = [
    { label: "Aktivë tani", value: count("active"), cls: "text-green-600" },
    { label: "Të planifikuar", value: count("scheduled"), cls: "text-blue-600" },
    { label: "Skadojnë ≤ 3 ditë", value: soon.length, cls: soon.length ? "text-amber-600" : "text-gray-400" },
    { label: "Të skaduar", value: count("expired"), cls: "text-gray-500" },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-xs font-extrabold uppercase tracking-wide text-gray-400">{t.label}</p>
            <p className={`mt-1 text-3xl font-extrabold tabular-nums ${t.cls}`}>{t.value}</p>
          </div>
        ))}
      </div>

      {soon.length > 0 && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5">
          <p className="font-extrabold text-amber-900">
            <LineIcon name="alert" /> {soon.length === 1 ? "1 baner skadon" : `${soon.length} banera skadojnë`} brenda 3 ditëve – kontakto klientët për vazhdim
          </p>
          <ul className="mt-3 space-y-2">
            {soon.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-4 py-3 text-sm">
                <span className="font-bold text-gray-900">
                  {r.client_name ? `${r.client_name} – ` : ""}
                  {r.title}
                  <span className="ml-2 font-semibold text-gray-400">({getAdPosition(r.position).title})</span>
                </span>
                <span className="flex items-center gap-3">
                  <span className="font-extrabold text-amber-700">{r.status.timing}</span>
                  <Link href={`/admin/advertising/raport/${r.id}`} className="font-extrabold text-[#d41c3d] hover:underline">
                    Raporti →
                  </Link>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/** Numri i banerave aktive per nje pozicion (per kartat). */
export function usePositionCounts() {
  const [counts, setCounts] = useState<Record<string, number>>({});
  useEffect(() => {
    supabase
      .from("ad_banners")
      .select("*")
      .then(({ data }) => {
        const map: Record<string, number> = {};
        for (const r of (data as Row[]) || []) {
          if (getBannerStatus(r).key === "active") map[r.position] = (map[r.position] || 0) + 1;
        }
        setCounts(map);
      });
  }, []);
  return counts;
}
