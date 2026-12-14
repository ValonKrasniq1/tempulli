"use client";
/* Planet e çmimeve për kompanitë (Punë). Del vetëm kur admini i ndez (job_plans_on = "on").
   Pagesa bëhet me kontakt: butoni hap WhatsApp/email me planin e zgjedhur. */
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { parseContact, parsePlans, planContactHref, type JobPlan, type JobPlansContact } from "../lib/jobPlans";

export default function JobPlansBox({ compact = false, id }: { compact?: boolean; id?: string }) {
  const [data, setData] = useState<{ plans: JobPlan[]; contact: JobPlansContact } | null>(null);

  useEffect(() => {
    let alive = true;
    supabase
      .from("site_settings")
      .select("key,value")
      .in("key", ["job_plans_on", "job_plans", "job_plans_contact"])
      .then(({ data: rows }) => {
        const get = (k: string) => ((rows as { key: string; value: string | null }[]) || []).find((r) => r.key === k)?.value;
        if (!alive || get("job_plans_on") !== "on") return;
        setData({ plans: parsePlans(get("job_plans")), contact: parseContact(get("job_plans_contact")) });
      });
    return () => {
      alive = false;
    };
  }, []);

  if (!data || !data.plans.length) return null;
  const once = data.plans.filter((p) => p.period === "copë");
  const monthly = data.plans.filter((p) => p.period === "muaj");

  const Card = ({ p }: { p: JobPlan }) => (
    <div className={`tp-box relative flex flex-col rounded-2xl p-5 ${p.highlight ? "ring-2 ring-[#D41C3D]" : ""}`}>
      {p.highlight && <span className="absolute -top-2.5 left-4 rounded-full bg-[#D41C3D] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">Më e zgjedhura</span>}
      <p className="tp-box-title font-extrabold">{p.name}</p>
      <p className="tp-box-title mt-1 text-3xl font-black tabular-nums">
        {p.price}€<span className="tp-box-text text-sm font-semibold">{p.period === "muaj" ? " /muaj" : " /shpallje"}</span>
      </p>
      {p.features.length > 0 && (
        <ul className="tp-box-text mt-3 grid gap-1.5 text-sm">
          {p.features.map((f) => (
            <li key={f} className="flex gap-2">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 shrink-0" aria-hidden="true"><path d="m5 12 5 5L20 7" /></svg>
              {f}
            </li>
          ))}
        </ul>
      )}
      <a href={planContactHref(data.contact, p)} target="_blank" rel="noopener noreferrer" className={`mt-4 rounded-xl px-4 py-2.5 text-center text-sm font-bold ${p.highlight ? "bg-[#D41C3D] text-white" : "tp-box-btn2"}`}>
        Zgjidh {p.name}
      </a>
    </div>
  );

  return (
    <section id={id} className={compact ? "" : "mt-12 scroll-mt-28"} aria-label="Çmimet për kompanitë">
      {!compact && (
        <div className="mb-4">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[#f04b68]">Për kompanitë</p>
          <h2 className="mt-1 text-2xl font-extrabold">Publiko ofertën tënde të punës</h2>
          {data.contact.note && <p className="mt-1 text-sm text-white/60">{data.contact.note}</p>}
        </div>
      )}
      {once.length > 0 && (
        <>
          {monthly.length > 0 && <p className="mb-2 text-sm font-bold text-white/70">Pagesë vetme</p>}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{once.map((p) => <Card key={p.name} p={p} />)}</div>
        </>
      )}
      {monthly.length > 0 && (
        <>
          <p className="mb-2 mt-6 text-sm font-bold text-white/70">Abonime</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{monthly.map((p) => <Card key={p.name} p={p} />)}</div>
        </>
      )}
    </section>
  );
}
