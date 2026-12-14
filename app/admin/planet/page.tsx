"use client";
/* Admin: Planet e Punës – on/off, çmimet, çka përfshin secili plan dhe kontakti për pagesë */
import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";
import LineIcon from "../../../components/LineIcon";
import { DEFAULT_CONTACT, DEFAULT_PLANS, parseContact, parsePlans, type JobPlan, type JobPlansContact } from "../../../lib/jobPlans";

type EditPlan = JobPlan & { featuresText: string };
const toEdit = (p: JobPlan): EditPlan => ({ ...p, featuresText: p.features.join("\n") });

export default function Page() {
  const [on, setOn] = useState<boolean | null>(null);
  const [plans, setPlans] = useState<EditPlan[]>(DEFAULT_PLANS.map(toEdit));
  const [contact, setContact] = useState<JobPlansContact>(DEFAULT_CONTACT);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    supabase
      .from("site_settings")
      .select("key,value")
      .in("key", ["job_plans_on", "job_plans", "job_plans_contact"])
      .then(({ data }) => {
        const get = (k: string) => ((data as { key: string; value: string | null }[]) || []).find((r) => r.key === k)?.value;
        setOn(get("job_plans_on") === "on");
        if (get("job_plans")) setPlans(parsePlans(get("job_plans")).map(toEdit));
        if (get("job_plans_contact")) setContact(parseContact(get("job_plans_contact")));
      });
  }, []);

  const upd = (i: number, patch: Partial<EditPlan>) => setPlans((ps) => ps.map((p, j) => (j === i ? { ...p, ...patch } : p)));

  async function toggle() {
    const next = !on;
    setBusy(true);
    const { error } = await supabase.from("site_settings").upsert({ key: "job_plans_on", value: next ? "on" : "off" }, { onConflict: "key" });
    setBusy(false);
    if (error) return setMsg(error.message);
    setOn(next);
    setMsg(next ? "✓ Planet u ndezën. Dalin te faqja Punë." : "✓ Planet u fikën. Faqja Punë s'tregon çmime.");
  }

  async function save() {
    const clean: JobPlan[] = plans
      .filter((p) => p.name.trim())
      .map((p) => ({ name: p.name.trim(), price: p.price.trim(), period: p.period, highlight: !!p.highlight, features: p.featuresText.split("\n").map((l) => l.trim()).filter(Boolean) }));
    setBusy(true);
    const { error } = await supabase.from("site_settings").upsert(
      [
        { key: "job_plans", value: JSON.stringify(clean) },
        { key: "job_plans_contact", value: JSON.stringify(contact) },
      ],
      { onConflict: "key" }
    );
    setBusy(false);
    setMsg(error ? error.message : "✓ Planet u ruajtën.");
  }

  const field = "w-full rounded-xl border px-3 py-2.5 text-sm";
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold"><LineIcon name="briefcase" /> Planet e Punës</h1>
        <p className="mt-1 text-gray-500">Çmimet për kompanitë që postojnë oferta pune. Pagesa bëhet me kontakt (WhatsApp/email) – pastaj te Shpalljet e bën ofertën „★ Premium“.</p>
      </div>

      <section className="flex items-center justify-between gap-4 rounded-2xl bg-white p-5 shadow-sm">
        <div>
          <p className="font-extrabold">Shfaq çmimet te faqja Punë</p>
          <p className="text-sm text-gray-500">OFF = asnjë çmim s’del; postimi mbetet si sot.</p>
        </div>
        {on === null ? (
          <span className="text-sm text-gray-400">…</span>
        ) : (
          <button type="button" role="switch" aria-checked={on} disabled={busy} onClick={() => void toggle()} className={`relative h-9 w-16 shrink-0 rounded-full transition-colors disabled:opacity-50 ${on ? "bg-green-600" : "bg-gray-300"}`}>
            <span className={`absolute top-1 h-7 w-7 rounded-full bg-white shadow transition-all ${on ? "left-8" : "left-1"}`} />
          </button>
        )}
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="text-xl font-extrabold">Kontakti për pagesë</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-bold">WhatsApp (me prefiks, p.sh. +38349…)
            <input className={field} value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} placeholder="+383 49 000 000" />
          </label>
          <label className="grid gap-1 text-sm font-bold">Email (nëse s’ka WhatsApp)
            <input className={field} type="email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} placeholder="reklama@tempulli.info" />
          </label>
          <label className="grid gap-1 text-sm font-bold sm:col-span-2">Teksti nën titull
            <input className={field} value={contact.note} onChange={(e) => setContact({ ...contact, note: e.target.value })} />
          </label>
        </div>
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold">Planet</h2>
          <button type="button" onClick={() => setPlans((ps) => [...ps, { name: "", price: "", period: "copë", features: [], featuresText: "" }])} className="rounded-xl border px-4 py-2 text-sm font-bold">+ Shto plan</button>
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {plans.map((p, i) => (
            <div key={i} className={`grid gap-3 rounded-2xl border p-4 ${p.highlight ? "border-[#d41c3d]" : ""}`}>
              <div className="grid grid-cols-[1fr_100px_120px] gap-2">
                <input className={field} value={p.name} onChange={(e) => upd(i, { name: e.target.value })} placeholder="Emri, p.sh. Premium" />
                <input className={field} inputMode="decimal" value={p.price} onChange={(e) => upd(i, { price: e.target.value })} placeholder="€" />
                <select className={field} value={p.period} onChange={(e) => upd(i, { period: e.target.value as JobPlan["period"] })}>
                  <option value="copë">për shpallje</option>
                  <option value="muaj">në muaj</option>
                </select>
              </div>
              <label className="grid gap-1 text-sm font-bold">Çka përfshin (një për rresht)
                <textarea className={field} rows={3} value={p.featuresText} onChange={(e) => upd(i, { featuresText: e.target.value })} />
              </label>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="flex items-center gap-2 text-sm font-bold">
                  <input type="checkbox" checked={!!p.highlight} onChange={(e) => upd(i, { highlight: e.target.checked })} className="h-5 w-5 accent-[#d41c3d]" /> „Më e zgjedhura“
                </label>
                <button type="button" onClick={() => setPlans((ps) => ps.filter((_, j) => j !== i))} className="text-sm font-bold text-red-600">Fshij planin</button>
              </div>
            </div>
          ))}
        </div>
        <button type="button" disabled={busy} onClick={() => void save()} className="mt-4 rounded-xl bg-[#d41c3d] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">Ruaj planet</button>
      </section>

      {msg && <p className="rounded-xl bg-green-50 p-3 text-sm text-green-900">{msg}</p>}
    </div>
  );
}
