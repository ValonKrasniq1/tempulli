"use client";
/* Pasqyra e dashboard-it: shifrat e sotme, leximet sipas ores, vemendja, lajmet e sotme, celesat, reklamat, sherbimet, edicionet. */
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

type Ov = { views_today: number; uniq_today: number; views_yday: number; uniq_yday: number; clicks_today: number; clicks_yday: number; hours: number[]; hours_yday: number[]; slugs: Record<string, number> };
type TPost = { id: number; title: string; slug: string; category: string; status: string; image_url?: string | null };
type TAd = { id: number; title: string; position: string; start_date?: string | null; end_date?: string | null };
const fmt = (n: number) => new Intl.NumberFormat("de-DE").format(n);
const pct = (a: number, b: number) => (b > 0 ? Math.round(((a - b) / b) * 100) : null);
const num = (v: string) => {
  const n = (v || "").match(/\d+/g);
  return n ? Math.max(...n.map(Number)) : 0;
};
function hourNow() {
  return Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Europe/Belgrade" }).format(new Date())) % 24;
}
function dayStartIso() {
  const d = new Date();
  const h = hourNow();
  return new Date(d.getTime() - (h * 3600 + d.getMinutes() * 60 + d.getSeconds()) * 1000).toISOString();
}
function adProgress(a: TAd) {
  const s = a.start_date ? Date.parse(a.start_date) : NaN;
  const e = a.end_date ? Date.parse(a.end_date) : NaN;
  if (isNaN(s) || isNaN(e) || e <= s) return null;
  return Math.max(0, Math.min(100, Math.round(((Date.now() - s) / (e - s)) * 100)));
}
function Spark({ data, color }: { data: number[]; color: string }) {
  const max = Math.max(1, ...data);
  const pts = data.map((v, i) => `${(i / Math.max(1, data.length - 1)) * 100},${28 - (v / max) * 26}`).join(" ");
  return (
    <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="mt-3 h-8 w-full" aria-hidden="true">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}
function Kpi({ label, value, delta, badge, spark, color }: { label: string; value: string; delta?: number | null; badge?: string; spark?: number[]; color: string }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
      <p className="text-sm font-semibold text-gray-500">{label}</p>
      <div className="mt-1 flex items-end justify-between gap-2">
        <p className="text-3xl font-extrabold tabular-nums tracking-tight">{value}</p>
        {badge ? (
          <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-700">{badge}</span>
        ) : delta !== undefined && delta !== null ? (
          <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${delta >= 0 ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>{delta >= 0 ? "+" : ""}{delta}%</span>
        ) : null}
      </div>
      {spark && spark.some((v) => v > 0) ? <Spark data={spark} color={color} /> : <div className="mt-3 h-8" />}
    </div>
  );
}

type Todo = { n: number; label: string; sub: string; href: string; tone: string };
// Reklamat online ruhen te ad_shop_settings (SQL 33), jo te site_settings
const ADS_KEY = "ads_selfservice";
const TOGGLES: { key: string; label: string; def: boolean }[] = [
  { key: "nafta_auto", label: "NaftaSot automatik", def: false },
  { key: "job_plans_on", label: "Planet e Punës", def: false },
  { key: "jobs", label: "Punë", def: true },
  { key: "market", label: "Shit–Bli", def: true },
  { key: "theme_switch", label: "Pamja e bardhë", def: true },
  { key: ADS_KEY, label: "Reklamat online", def: false },
];
const TONES: Record<string, string> = {
  amber: "bg-amber-100 text-amber-700",
  red: "bg-red-100 text-red-700",
  purple: "bg-purple-100 text-purple-700",
  gray: "bg-gray-100 text-gray-700",
  blue: "bg-blue-100 text-blue-700",
};

export default function AdminOverview() {
  const [todos, setTodos] = useState<Todo[] | null>(null);
  const [flags, setFlags] = useState<Record<string, boolean> | null>(null);
  const [ov, setOv] = useState<Ov | null | false>(null);
  const [posts, setPosts] = useState<TPost[] | null>(null);
  const [ads, setAds] = useState<TAd[] | null>(null);
  const [svc, setSvc] = useState<{ nafta?: string; kufiri?: string; rryma?: string }>({});
  const [{ curH }] = useState(() => ({ curH: hourNow() }));
  const [{ hello, today }] = useState(() => {
    const d = new Date();
    const h = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Europe/Belgrade" }).format(d));
    return {
      hello: h < 11 ? "Mirëmëngjes" : h < 18 ? "Mirëdita" : "Mirëmbrëma",
      today: d.toLocaleDateString("sq-AL", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Belgrade" }),
    };
  });

  useEffect(() => {
    let alive = true;
    const soon = new Date(Date.now() + 3 * 864e5).toISOString();
    const nowIso = new Date().toISOString();
    Promise.all([
      supabase.from("marketplace_listings").select("id", { count: "exact", head: true }).eq("status", "pending"),
      supabase.from("site_errors").select("id", { count: "exact", head: true }),
      supabase.from("ad_banners").select("id", { count: "exact", head: true }).eq("is_active", true).gt("end_date", nowIso).lt("end_date", soon),
      supabase.from("posts").select("id", { count: "exact", head: true }).eq("status", "draft"),
      supabase.from("site_settings").select("key,value").in("key", TOGGLES.map((t) => t.key)),
      supabase.rpc("get_overview"),
      supabase.from("posts").select("id,title,slug,category,status,image_url").gte("created_at", dayStartIso()).order("created_at", { ascending: false }).limit(8),
      supabase.from("ad_banners").select("id,title,position,start_date,end_date").eq("is_active", true).order("end_date", { ascending: true }).limit(5),
      supabase.from("ad_requests").select("id", { count: "exact", head: true }).neq("status", "rejected").is("banner_id", null),
      supabase.from("ad_shop_settings").select("enabled").eq("id", 1).maybeSingle(),
    ]).then(([listings, errors, ads, drafts, settings, o, tp, ab, adReq, shop]) => {
      if (!alive) return;
      setOv(o.error || !o.data ? false : (o.data as Ov));
      setPosts((tp.data as TPost[]) || []);
      setAds(((ab.data as TAd[]) || []).filter((a) => !a.end_date || Date.parse(a.end_date) > Date.now()));
      setTodos([
        { n: adReq.count ?? 0, label: "Kërkesa për reklamë", sub: "Mirato banerin ose shëno pagesën", href: "/admin/advertising/kerkesat", tone: "amber" },
        { n: listings.count ?? 0, label: "Shpallje në pritje", sub: "Punë dhe Shit–Bli për miratim", href: "/admin/shpalljet", tone: "amber" },
        { n: errors.count ?? 0, label: "Gabime në faqe", sub: "Shiko dhe shëno „U rregullua“", href: "/admin/gabimet", tone: "red" },
        { n: ads.count ?? 0, label: "Reklama që skadojnë", sub: "Brenda 3 ditëve – zgjati ose zëvendësoji", href: "/admin/advertising", tone: "purple" },
        { n: drafts.count ?? 0, label: "Lajme në draft", sub: "Të papublikuara", href: "/admin/articles", tone: "gray" },
      ]);
      const out: Record<string, boolean> = {};
      for (const t of TOGGLES) {
        const row = ((settings.data as { key: string; value: string | null }[]) || []).find((r) => r.key === t.key);
        out[t.key] = row ? row.value === "on" : t.def;
      }
      out[ADS_KEY] = !!(shop.data as { enabled: boolean } | null)?.enabled;
      setFlags(out);
    });
    fetch("/api/sherbime")
      .then((x) => x.json())
      .then((d) => {
        if (!alive) return;
        const dz = (d?.fuels || []).find((f: { name: string }) => /dizel/i.test(f.name)) || (d?.fuels || [])[0];
        setSvc((v) => ({ ...v, nafta: dz ? `${dz.today.toFixed(2).replace(".", ",")} €` : "", rryma: d?.rryma || "" }));
      })
      .catch(() => {});
    fetch("/api/kufiri")
      .then((x) => x.json())
      .then((d) => {
        const rows: { carIn: string; carOut: string }[] = d?.mpb?.rows || [];
        if (alive && rows.length) setSvc((v) => ({ ...v, kufiri: `deri ${Math.max(...rows.map((x) => Math.max(num(x.carIn), num(x.carOut))))} min` }));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  async function toggle(key: string) {
    if (!flags) return;
    const v = !flags[key];
    if (key === ADS_KEY) {
      if (v) {
        const { data } = await supabase.from("ad_shop_settings").select("iban").eq("id", 1).maybeSingle();
        if (!(data as { iban: string } | null)?.iban?.trim()) {
          alert("Shkruaj fillimisht IBAN-in te „Çmimet e reklamave“.");
          return;
        }
      }
      setFlags({ ...flags, [key]: v });
      const { error } = await supabase.from("ad_shop_settings").update({ enabled: v, updated_at: new Date().toISOString() }).eq("id", 1);
      if (error) setFlags({ ...flags, [key]: !v });
      return;
    }
    setFlags({ ...flags, [key]: v });
    const { error } = await supabase.from("site_settings").upsert({ key, value: v ? "on" : "off" }, { onConflict: "key" });
    if (error) setFlags({ ...flags, [key]: !v });
  }

  const open = todos || [];
  const published = (posts || []).filter((p) => p.status === "published").length;
  const o = ov || null;
  const hours = o?.hours || [];
  const maxH = Math.max(1, ...hours, ...(o?.hours_yday || []));
  const cum = (a: number[]) => a.slice(0, curH + 1).reduce<number[]>((acc, v) => [...acc, (acc[acc.length - 1] || 0) + v], []);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold capitalize text-gray-500">{today}</p>
          <h1 className="text-3xl font-extrabold tracking-tight">{hello}, Valon</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href="/" target="_blank" className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-bold">↗ Hape portalin</a>
          <Link href="/admin/articles" className="rounded-xl bg-[#d41c3d] px-4 py-2.5 text-sm font-extrabold text-white">+ Lajm i ri</Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Kpi label="Lexime sot" value={o ? fmt(o.views_today) : "—"} delta={o ? pct(o.views_today, o.views_yday) : null} spark={o ? cum(hours) : undefined} color="#16a34a" />
        <Kpi label="Lexues unikë" value={o ? fmt(o.uniq_today) : "—"} delta={o ? pct(o.uniq_today, o.uniq_yday) : null} spark={o ? hours.slice(0, curH + 1) : undefined} color="#16a34a" />
        <Kpi label="Lajme të publikuara sot" value={posts ? String(published) : "—"} badge="objektivi 8–15" color="#2563eb" />
        <Kpi label="Klikime reklamash" value={o ? fmt(o.clicks_today) : "—"} delta={o ? pct(o.clicks_today, o.clicks_yday) : null} color="#d41c3d" />
      </div>
      {ov === false && (
        <p className="rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-800">Për leximet dhe grafikun ekzekuto <b>security-migrations/32-pasqyra.sql</b> te Supabase → SQL Editor. Krahasimi (+%) është me djeshën deri në këtë orë.</p>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between">
            <p className="font-extrabold">Lexime sot, sipas orës</p>
            <span className="text-xs font-semibold text-gray-400">gri = dje në atë orë</span>
          </div>
          <div className="mt-4 flex h-44 items-end gap-[3px] sm:gap-1.5">
            {Array.from({ length: 24 }, (_, h) => {
              const future = h > curH;
              const v = future ? o?.hours_yday?.[h] || 0 : hours[h] || 0;
              const bg = future ? "#e5e7eb" : h === curH ? "#d41c3d" : "#fbcfd8";
              return (
                <div key={h} title={`${String(h).padStart(2, "0")}:00 – ${fmt(v)} lexime${future ? " (dje)" : ""}`} className="flex-1 rounded-t-md" style={{ height: `${Math.max(3, (v / maxH) * 100)}%`, background: bg }} />
              );
            })}
          </div>
          <div className="mt-2 flex justify-between text-[11px] font-semibold text-gray-400">
            <span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>23:00</span>
          </div>
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="font-extrabold">Duhet vëmendja jote</p>
          {todos === null ? (
            <p className="mt-3 text-sm text-gray-400">Duke kontrolluar…</p>
          ) : open.every((t) => t.n === 0) ? (
            <p className="mt-3 rounded-xl bg-green-50 p-4 text-sm font-semibold text-green-800">✓ Gjithçka në rregull – asgjë s’pret për ty tani.</p>
          ) : (
            <div className="mt-3 grid gap-2.5">
              {open.map((t) => (
                <Link key={t.label} href={t.href} className={`flex items-center gap-3 rounded-xl border border-gray-100 p-3 transition hover:border-[#d41c3d] ${t.n === 0 ? "opacity-50" : ""}`}>
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-base font-extrabold ${t.n === 0 ? "bg-green-50 text-green-700" : TONES[t.tone]}`}>{t.n}</span>
                  <span className="min-w-0 flex-1 text-sm leading-snug">
                    <b className="block">{t.label}</b>
                    <span className="text-xs text-gray-500">{t.sub}</span>
                  </span>
                  <span className="text-gray-400">›</span>
                </Link>
              ))}
            </div>
          )}
        </section>

      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between">
            <p className="font-extrabold">Lajmet e sotme</p>
            <Link href="/admin/articles" className="text-sm font-bold text-[#d41c3d]">Të gjitha →</Link>
          </div>
          {posts === null ? (
            <p className="mt-3 text-sm text-gray-400">Duke ngarkuar…</p>
          ) : posts.length === 0 ? (
            <p className="mt-3 rounded-xl bg-gray-50 p-4 text-sm font-semibold text-gray-600">Ende s’ka lajme sot. <Link href="/admin/articles" className="text-[#d41c3d] underline">Shkruaj të parin →</Link></p>
          ) : (
            <ul className="mt-2 divide-y divide-gray-100">
              {posts.map((p) => (
                <li key={p.id} className="flex items-center gap-3 py-2.5">
                  {p.image_url ? <img src={p.image_url} alt="" className="h-10 w-14 shrink-0 rounded-lg object-cover" /> : <span className="h-10 w-14 shrink-0 rounded-lg bg-gray-100" />}
                  <a href={`/${p.slug}`} target="_blank" className="min-w-0 flex-1 truncate text-sm font-bold hover:underline">{p.title}</a>
                  <span className="hidden w-24 shrink-0 truncate text-xs font-semibold text-gray-500 sm:block">{p.category}</span>
                  <span className="w-14 shrink-0 text-right text-sm font-extrabold tabular-nums">{p.status === "published" && o ? fmt(o.slugs?.[p.slug] || 0) : "—"}</span>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${p.status === "published" ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>{p.status === "published" ? "Publikuar" : "Draft"}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="font-extrabold">Çelësat e shpejtë</p>
          <div className="mt-3 grid gap-2.5">
            {TOGGLES.map((t) => (
              <div key={t.key} className="flex items-center justify-between text-sm font-semibold">
                <span>{t.label}</span>
                {flags === null ? (
                  <span className="text-gray-300">…</span>
                ) : (
                  <button type="button" role="switch" aria-checked={flags[t.key]} aria-label={t.label} onClick={() => void toggle(t.key)} className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${flags[t.key] ? "bg-green-600" : "bg-gray-300"}`}>
                    <span className={`absolute top-[3px] h-[18px] w-[18px] rounded-full bg-white shadow transition-all ${flags[t.key] ? "left-[23px]" : "left-[3px]"}`} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="font-extrabold">Reklamat aktive</p>
            <Link href="/admin/advertising" className="text-sm font-bold text-[#d41c3d]">›</Link>
          </div>
          {ads === null ? (
            <p className="mt-3 text-sm text-gray-400">…</p>
          ) : ads.length === 0 ? (
            <p className="mt-3 text-sm font-semibold text-gray-500">S’ka reklama aktive. <Link href="/reklamo" className="text-[#d41c3d] underline">Faqja Reklamo</Link></p>
          ) : (
            <div className="mt-3 grid gap-3">
              {ads.map((a) => {
                const pr = adProgress(a);
                return (
                  <div key={a.id}>
                    <div className="flex justify-between gap-2 text-sm"><b className="truncate">{a.title || `Reklama #${a.id}`}</b><span className="shrink-0 text-xs font-semibold text-gray-500">{a.position}</span></div>
                    {pr !== null ? (
                      <>
                        <div className="mt-1 h-1.5 rounded-full bg-gray-100"><div className="h-1.5 rounded-full bg-[#d41c3d]" style={{ width: `${pr}%` }} /></div>
                        <p className="mt-0.5 text-[11px] text-gray-400">{pr}% e afatit{a.end_date ? ` · skadon ${new Date(a.end_date).toLocaleDateString("sq-AL", { day: "numeric", month: "short" })}` : ""}</p>
                      </>
                    ) : (
                      <p className="mt-0.5 text-[11px] text-gray-400">pa afat</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="font-extrabold">Shërbimet sot</p>
          <div className="mt-3 grid gap-2">
            {[["Nafta (dizel)", svc.nafta, "/admin/sherbime"], ["Kufiri", svc.kufiri, "/kufiri"], ["Rryma sot", svc.rryma, "/admin/sherbime"]].map(([l, v, h]) => (
              <Link key={l} href={h as string} className="flex items-center justify-between rounded-xl border border-gray-100 px-3 py-2.5 text-sm hover:border-[#d41c3d]">
                <span className="font-semibold">{l}</span>
                <b className={v ? "" : "text-[#d41c3d]"}>{v || "Përditëso ›"}</b>
              </Link>
            ))}
          </div>
        </section>

        <section className="rounded-2xl p-5 text-white shadow-sm" style={{ background: "#0B0D0F" }}>
          <p className="font-extrabold">Edicionet</p>
          <div className="mt-3 grid gap-2.5">
            {[["Tempulli", "/", "#D41C3D", "Lajmet kryesore"], ["Lugina", "/lugina", "#EA580C", "Preshevë · Bujanoc"], ["Tech", "/teknologji", "#22a35a", "Teknologji"], ["Sport", "/sport", "#2563EB", "Rezultatet"]].map(([n, h, c, d]) => (
              <a key={n} href={h} target="_blank" className="flex items-center gap-3 rounded-lg py-1 hover:opacity-80">
                <span className="grid h-7 w-7 place-items-center rounded-lg text-sm font-black" style={{ background: c }}>t</span>
                <b className="flex-1 text-sm">{n}</b>
                <span className="text-xs" style={{ color: c }}>{d}</span>
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
