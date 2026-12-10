"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

import { EmojiText } from "../../../components/LineIcon";
type Option = { id: number; poll_id: number; label: string; sort_order: number };
type Poll = { id: number; question: string; is_active: boolean; created_at: string };
type Vote = { poll_id: number; option_id: number; city: string | null; country: string | null; device: string | null; created_at: string };

const MAX_OPTIONS = 50;

const COUNTRY: Record<string, string> = { XK: "Kosovë", RS: "Serbi", AL: "Shqipëri", MK: "Maqedoni", ME: "Mal i Zi", DE: "Gjermani", CH: "Zvicër", AT: "Austri", US: "SHBA", GB: "Britani", IT: "Itali", FR: "Francë", SE: "Suedi", BE: "Belgjikë", NL: "Holandë" };
const DEVICE: Record<string, string> = { telefon: "📱 Telefon", kompjuter: "💻 Kompjuter", tablet: "📟 Tablet" };

function countBy(list: Vote[], key: (v: Vote) => string) {
  const m = new Map<string, number>();
  for (const v of list) m.set(key(v), (m.get(key(v)) || 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

function Breakdown({ title, rows, total }: { title: string; rows: [string, number][]; total: number }) {
  return (
    <div>
      <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-gray-400">{title}</p>
      {rows.length === 0 ? (
        <p className="text-sm text-gray-400">Ende s’ka të dhëna.</p>
      ) : (
        <ul className="space-y-1.5">
          {rows.slice(0, 8).map(([k, n]) => (
            <li key={k} className="flex items-center justify-between gap-3 text-sm">
              <span className="truncate text-gray-800"><EmojiText text={k} /></span>
              <span className="shrink-0 font-bold text-gray-950">
                {n} <span className="font-medium text-gray-400">({total ? Math.round((n / total) * 100) : 0}%)</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function PollsAdminPage() {
  const [polls, setPolls] = useState<Poll[]>([]);
  const [options, setOptions] = useState<Option[]>([]);
  const [votes, setVotes] = useState<Vote[]>([]);
  const [question, setQuestion] = useState("");
  const [answers, setAnswers] = useState<string[]>(["Po", "Jo"]);
  const [activate, setActivate] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  async function load() {
    const [p, o, v] = await Promise.all([
      supabase.from("polls").select("id,question,is_active,created_at").order("created_at", { ascending: false }),
      supabase.from("poll_options").select("id,poll_id,label,sort_order").order("sort_order"),
      supabase.from("poll_votes").select("poll_id,option_id,city,country,device,created_at").order("created_at", { ascending: false }).limit(100000),
    ]);
    if (p.error) {
      setMessage({ ok: false, text: "Ekzekuto SQL-në 10 (sondazhet) në Supabase që të aktivizohet kjo faqe." });
      return;
    }
    setPolls((p.data as Poll[]) || []);
    setOptions((o.data as Option[]) || []);
    setVotes((v.data as Vote[]) || []);
  }

  useEffect(() => {
    void load();
  }, []);

  function setAnswer(i: number, value: string) {
    setAnswers((a) => a.map((x, j) => (j === i ? value : x)));
  }

  async function create() {
    const q = question.trim();
    const list = answers.map((a) => a.trim()).filter(Boolean);
    if (q.length < 5) return setMessage({ ok: false, text: "Shkruaj pyetjen (së paku 5 shkronja)." });
    if (list.length < 2) return setMessage({ ok: false, text: "Duhen së paku 2 përgjigje." });

    setSaving(true);
    setMessage(null);
    if (activate) await supabase.from("polls").update({ is_active: false }).eq("is_active", true);
    const { data, error } = await supabase.from("polls").insert({ question: q, is_active: activate }).select("id").single();
    if (error || !data) {
      setSaving(false);
      return setMessage({ ok: false, text: "Gabim: " + (error?.message || "sondazhi nuk u ruajt") });
    }
    const { error: optErr } = await supabase
      .from("poll_options")
      .insert(list.map((label, i) => ({ poll_id: data.id, label, sort_order: i })));
    setSaving(false);
    if (optErr) return setMessage({ ok: false, text: "Gabim te përgjigjet: " + optErr.message });

    setQuestion("");
    setAnswers(["Po", "Jo"]);
    setMessage({ ok: true, text: activate ? "Sondazhi u publikua në ballinë." : "Sondazhi u ruajt (OFF)." });
    void load();
  }

  async function toggle(p: Poll) {
    if (!p.is_active) await supabase.from("polls").update({ is_active: false }).eq("is_active", true);
    await supabase.from("polls").update({ is_active: !p.is_active }).eq("id", p.id);
    void load();
  }

  async function remove(p: Poll) {
    if (!confirm(`Ta fshij sondazhin "${p.question}" bashkë me të gjitha votat? Kjo nuk kthehet mbrapsht.`)) return;
    await supabase.from("polls").delete().eq("id", p.id);
    void load();
  }

  const input = "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-900 outline-none focus:border-[#d41c3d]";

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-3xl font-black text-gray-950">Sondazhet</h1>
        <p className="mt-1 text-gray-500">Vetëm një sondazh mund të jetë ON. Ai shfaqet në ballinë, djathtas lajmeve kryesore.</p>
      </div>

      {message && (
        <p className={`rounded-xl px-4 py-3 text-sm font-semibold ${message.ok ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>{message.text}</p>
      )}

      {/* Sondazh i ri */}
      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-extrabold text-gray-950">Sondazh i ri</h2>
        <label className="mt-4 block text-sm font-bold text-gray-700">
          Pyetja
          <input className={`${input} mt-1.5`} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="P.sh. A është drejtësia e barabartë për të gjithë në Kosovë?" maxLength={200} />
        </label>

        <p className="mt-5 text-sm font-bold text-gray-700">
          Përgjigjet <span className="font-medium text-gray-400">({answers.length}/{MAX_OPTIONS})</span>
        </p>
        <div className="mt-2 space-y-2">
          {answers.map((a, i) => (
            <div key={i} className="flex gap-2">
              <input className={input} value={a} onChange={(e) => setAnswer(i, e.target.value)} placeholder={`Përgjigja ${i + 1}`} maxLength={120} aria-label={`Përgjigja ${i + 1}`} />
              <button type="button" disabled={answers.length <= 2} onClick={() => setAnswers((x) => x.filter((_, j) => j !== i))} className="shrink-0 rounded-xl border border-gray-200 px-4 font-bold text-gray-500 hover:border-red-300 hover:text-red-600 disabled:opacity-30" aria-label={`Hiq përgjigjen ${i + 1}`}>
                ×
              </button>
            </div>
          ))}
        </div>
        <button type="button" disabled={answers.length >= MAX_OPTIONS} onClick={() => setAnswers((a) => [...a, ""])} className="mt-3 rounded-xl border border-dashed border-gray-300 px-4 py-2.5 text-sm font-bold text-gray-600 hover:border-[#d41c3d] hover:text-[#d41c3d] disabled:opacity-40">
          + Shto përgjigje
        </button>

        <label className="mt-5 flex items-center gap-3 text-sm font-bold text-gray-700">
          <input type="checkbox" checked={activate} onChange={(e) => setActivate(e.target.checked)} className="h-5 w-5 accent-[#d41c3d]" />
          Publikoje menjëherë në ballinë (ON)
        </label>

        <button type="button" onClick={create} disabled={saving} className="mt-5 rounded-xl bg-[#d41c3d] px-6 py-3 font-bold text-white disabled:opacity-50">
          {saving ? "Duke ruajtur..." : "Ruaj sondazhin"}
        </button>
      </section>

      {/* Lista */}
      <section className="space-y-4">
        <h2 className="text-lg font-extrabold text-gray-950">Të gjitha sondazhet</h2>
        {polls.length === 0 && <p className="text-gray-500">Ende s’ka sondazhe.</p>}
        {polls.map((p) => {
          const opts = options.filter((o) => o.poll_id === p.id);
          const pv = votes.filter((v) => v.poll_id === p.id);
          const total = pv.length;
          return (
            <article key={p.id} className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className={`inline-block rounded-full px-3 py-1 text-xs font-extrabold ${p.is_active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                    {p.is_active ? "ON · në ballinë" : "OFF"}
                  </span>
                  <h3 className="mt-2 text-lg font-extrabold text-gray-950">{p.question}</h3>
                  <p className="text-sm text-gray-500">
                    {total.toLocaleString("de-DE")} vota · {new Date(p.created_at).toLocaleDateString("sq-AL")}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => toggle(p)} className={`rounded-xl px-4 py-2.5 text-sm font-bold ${p.is_active ? "border border-gray-200 text-gray-700" : "bg-[#d41c3d] text-white"}`}>
                    {p.is_active ? "Fike (OFF)" : "Ndize (ON)"}
                  </button>
                  <button type="button" onClick={() => remove(p)} className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-bold text-red-600 hover:border-red-300">
                    Fshije
                  </button>
                </div>
              </div>
              <ul className="mt-4 space-y-3">
                {opts.map((o) => {
                  const n = pv.filter((v) => v.option_id === o.id).length;
                  const pct = total ? Math.round((n / total) * 100) : 0;
                  return (
                    <li key={o.id}>
                      <p className="text-sm text-gray-800">
                        <b>{o.label}</b> <span className="text-gray-500">({pct}%, {n} vota)</span>
                      </p>
                      <span className="mt-1 block h-2 overflow-hidden rounded-full bg-gray-100">
                        <span className="block h-full rounded-full bg-[#d41c3d]" style={{ width: `${pct}%` }} />
                      </span>
                    </li>
                  );
                })}
              </ul>

              {total > 0 && (
                <details className="mt-5 rounded-xl bg-gray-50 p-4">
                  <summary className="cursor-pointer text-sm font-extrabold text-gray-800">Kush po voton · qytetet, pajisjet, votat e fundit</summary>
                  <div className="mt-4 grid gap-6 sm:grid-cols-3">
                    <Breakdown title="Qytetet" total={total} rows={countBy(pv, (v) => v.city || "E panjohur")} />
                    <Breakdown title="Shtetet" total={total} rows={countBy(pv, (v) => (v.country ? COUNTRY[v.country] || v.country : "E panjohur"))} />
                    <Breakdown title="Pajisja" total={total} rows={countBy(pv, (v) => (v.device ? DEVICE[v.device] || v.device : "E panjohur"))} />
                  </div>
                  <p className="mb-2 mt-6 text-xs font-extrabold uppercase tracking-wider text-gray-400">Votat e fundit</p>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[520px] text-left text-sm">
                      <thead className="text-xs text-gray-400">
                        <tr><th className="py-1.5 pr-3 font-bold">Koha</th><th className="py-1.5 pr-3 font-bold">Qyteti</th><th className="py-1.5 pr-3 font-bold">Pajisja</th><th className="py-1.5 font-bold">Përgjigja</th></tr>
                      </thead>
                      <tbody>
                        {pv.slice(0, 15).map((v, i) => (
                          <tr key={i} className="border-t border-gray-200 text-gray-800">
                            <td className="py-1.5 pr-3 whitespace-nowrap">{new Date(v.created_at).toLocaleString("sq-AL", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</td>
                            <td className="py-1.5 pr-3">{v.city || "—"}{v.country ? `, ${COUNTRY[v.country] || v.country}` : ""}</td>
                            <td className="py-1.5 pr-3"><EmojiText text={v.device ? DEVICE[v.device] || v.device : "—"} /></td>
                            <td className="py-1.5">{opts.find((o) => o.id === v.option_id)?.label || "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </details>
              )}
            </article>
          );
        })}
      </section>
    </div>
  );
}
