"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

import LineIcon from "../../../components/LineIcon";
type Item = { path: string; title: string | null; category: string | null; image_url?: string | null; views: number; visitors?: number; prev_views: number };
type Trends = {
  hours: number;
  views: number;
  visitors: number;
  prev_views: number;
  top: Item[];
  rising: Item[];
  categories: { category: string; views: number; articles: number }[];
  sources: { source: string; views: number }[];
  cities: { city: string; country: string; views: number }[];
  devices: { device: string; views: number }[];
};

const RANGES = [
  { h: 3, label: "3 orët e fundit" },
  { h: 24, label: "24 orë" },
  { h: 168, label: "7 ditë" },
  { h: 720, label: "30 ditë" },
];

function change(now: number, before: number) {
  if (!before) return now ? { text: "e re", up: true } : { text: "—", up: false };
  const p = Math.round(((now - before) / before) * 100);
  return { text: `${p > 0 ? "+" : ""}${p}%`, up: p >= 0 };
}

const n = (v: number) => new Intl.NumberFormat("sq-AL").format(v);

function Bars({ rows }: { rows: { label: string; value: number }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="space-y-2.5">
      {rows.map((r) => (
        <li key={r.label}>
          <div className="mb-1 flex justify-between text-sm">
            <span className="truncate font-semibold text-gray-800">{r.label}</span>
            <span className="tabular-nums text-gray-500">{n(r.value)}</span>
          </div>
          <div className="h-2 rounded-full bg-gray-100">
            <div className="h-full rounded-full bg-[#d41c3d]" style={{ width: `${(r.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function TrendsPage() {
  const [hours, setHours] = useState(24);
  const [data, setData] = useState<Trends | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc("get_trends", { p_hours: hours });
    if (error) {
      setError(error.message.includes("get_trends") ? "Ekzekuto SQL-në 07 në Supabase që të aktivizohen Trendet." : error.message);
      return;
    }
    setError(null);
    setData(data as Trends);
  }, [hours]);

  useEffect(() => {
    void load();
    const t = window.setInterval(load, 60_000);
    return () => window.clearInterval(t);
  }, [load]);

  const total = data ? change(data.views, data.prev_views) : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl bg-white p-8 shadow-sm lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-[#d41c3d]"><LineIcon name="flame" /> Trendet</h1>
          <p className="mt-2 text-gray-500">Çfarë po lexojnë njerëzit tani në Tempull – përdore për të vendosur çfarë të shkruash dhe çfarë të ndash në rrjete. Rifreskohet çdo minutë.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {RANGES.map((r) => (
            <button
              key={r.h}
              type="button"
              onClick={() => setHours(r.h)}
              className={`rounded-full px-4 py-2 text-sm font-extrabold ${hours === r.h ? "bg-gray-950 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 font-bold text-amber-800">{error}</div>}

      {data && (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <p className="text-xs font-extrabold uppercase tracking-wide text-gray-400">Faqe të shikuara</p>
              <p className="mt-1 text-3xl font-extrabold tabular-nums">{n(data.views)}</p>
              {total && <p className={`text-sm font-bold ${total.up ? "text-green-600" : "text-red-600"}`}>{total.text} nga periudha e kaluar</p>}
            </div>
            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <p className="text-xs font-extrabold uppercase tracking-wide text-gray-400">Vizitorë unikë</p>
              <p className="mt-1 text-3xl font-extrabold tabular-nums">{n(data.visitors)}</p>
            </div>
            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <p className="text-xs font-extrabold uppercase tracking-wide text-gray-400">Burimi kryesor</p>
              <p className="mt-1 truncate text-2xl font-extrabold">{data.sources[0]?.source ?? "—"}</p>
            </div>
            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <p className="text-xs font-extrabold uppercase tracking-wide text-gray-400">Qyteti kryesor</p>
              <p className="mt-1 truncate text-2xl font-extrabold">{data.cities[0]?.city ?? "—"}</p>
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
            <section className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-lg font-extrabold">Më të lexuarat</h2>
              {data.top.length === 0 ? (
                <p className="text-sm text-gray-400">Ende pa të dhëna për këtë periudhë.</p>
              ) : (
                <ol className="divide-y divide-gray-100">
                  {data.top.map((a, i) => {
                    const c = change(a.views, a.prev_views);
                    return (
                      <li key={a.path} className="flex items-center gap-3 py-3">
                        <span className="w-6 shrink-0 text-center text-sm font-extrabold text-gray-400">{i + 1}</span>
                        {a.image_url ? (
                          <img src={a.image_url} alt="" className="h-11 w-16 shrink-0 rounded-lg object-cover" />
                        ) : (
                          <span className="h-11 w-16 shrink-0 rounded-lg bg-gray-100" />
                        )}
                        <a href={a.path} target="_blank" className="min-w-0 flex-1">
                          <span className="line-clamp-2 text-sm font-bold text-gray-900 hover:text-[#d41c3d]">{a.title || a.path}</span>
                          <span className="text-xs text-gray-400">{a.category || "Lajme"}</span>
                        </a>
                        <span className="shrink-0 text-right">
                          <span className="block text-sm font-extrabold tabular-nums">{n(a.views)}</span>
                          <span className={`block text-xs font-bold ${c.up ? "text-green-600" : "text-red-500"}`}>{c.text}</span>
                        </span>
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>

            <div className="space-y-6">
              <section className="rounded-2xl border border-orange-200 bg-orange-50 p-6">
                <h2 className="mb-1 text-lg font-extrabold"><LineIcon name="rocket" /> Në rritje të shpejtë</h2>
                <p className="mb-4 text-xs text-orange-800/70">Lajme që po lexohen shumë më shumë se më parë – shkruaj vazhdimin, ndaje në rrjete ose dërgo njoftim.</p>
                {data.rising.length === 0 ? (
                  <p className="text-sm text-gray-500">Asgjë në rritje të fortë tani.</p>
                ) : (
                  <ul className="space-y-2.5">
                    {data.rising.map((a) => (
                      <li key={a.path} className="flex items-start justify-between gap-3 rounded-xl bg-white p-3">
                        <a href={a.path} target="_blank" className="line-clamp-2 text-sm font-bold text-gray-900 hover:text-[#d41c3d]">{a.title || a.path}</a>
                        <span className="shrink-0 text-xs font-extrabold text-green-600">{change(a.views, a.prev_views).text}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="rounded-2xl bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-lg font-extrabold">Kategoritë</h2>
                <Bars rows={data.categories.map((c) => ({ label: c.category, value: Number(c.views) }))} />
              </section>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <section className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-lg font-extrabold">Nga vijnë lexuesit</h2>
              <Bars rows={data.sources.map((s) => ({ label: s.source, value: Number(s.views) }))} />
            </section>
            <section className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-lg font-extrabold">Qytetet</h2>
              <Bars rows={data.cities.map((c) => ({ label: `${c.city}${c.country ? ` (${c.country})` : ""}`, value: Number(c.views) }))} />
            </section>
            <section className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-lg font-extrabold">Pajisjet</h2>
              <Bars rows={data.devices.map((d) => ({ label: d.device, value: Number(d.views) }))} />
            </section>
          </div>
        </>
      )}
    </div>
  );
}
