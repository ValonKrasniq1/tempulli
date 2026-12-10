"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

import LineIcon from "../../../components/LineIcon";
type Post = { id: number; title: string; slug: string; lead: string | null; image_url: string | null; created_at: string };
type Log = { id: number; title: string; body: string | null; url: string | null; sent: number; failed: number; created_at: string };
type Stats = { total: number; mobile: number; desktop: number; last7: number };

function shortText(value: string | null, max = 140) {
  const t = (value || "").replace(/\s+/g, " ").trim();
  return t.length > max ? `${t.slice(0, max - 1)}…` : t;
}

export default function PushAdminPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [logs, setLogs] = useState<Log[]>([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [url, setUrl] = useState("/");
  const [image, setImage] = useState("");
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [setupError, setSetupError] = useState<string | null>(null);

  async function load() {
    const [s, p, l] = await Promise.all([
      supabase.rpc("get_push_stats"),
      supabase
        .from("posts")
        .select("id,title,slug,lead,image_url,created_at")
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(15),
      supabase.from("push_log").select("*").order("created_at", { ascending: false }).limit(20),
    ]);
    if (s.error) setSetupError("Njoftimet nuk janë aktivizuar ende. Ekzekuto SQL-në 04 në Supabase.");
    else setStats(s.data as Stats);
    setPosts((p.data as Post[]) || []);
    setLogs((l.data as Log[]) || []);
  }

  useEffect(() => {
    void load();
  }, []);

  function pickPost(id: string) {
    const post = posts.find((p) => String(p.id) === id);
    if (!post) return;
    setTitle(post.title.slice(0, 120));
    setBody(shortText(post.lead, 160));
    setUrl(`/${post.slug}`);
    setImage(post.image_url || "");
  }

  async function send() {
    if (!title.trim() || sending) return;
    const total = stats?.total ?? 0;
    if (!window.confirm(`Dërgo njoftimin te ${total} lexues?\n\n"${title}"`)) return;

    setSending(true);
    setMessage(null);
    const { data } = await supabase.auth.getSession();
    const res = await fetch("/api/push/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${data.session?.access_token || ""}`,
      },
      body: JSON.stringify({ title, body, url, image }),
    });
    const json = await res.json().catch(() => ({}));
    setSending(false);

    if (!res.ok) {
      setMessage({ ok: false, text: json.error || "Dërgimi dështoi." });
      return;
    }
    setMessage({
      ok: true,
      text: `✓ U dërgua te ${json.sent} lexues${json.removed ? ` · ${json.removed} pajisje të vjetra u hoqën` : ""}.`,
    });
    setTitle("");
    setBody("");
    setUrl("/");
    setImage("");
    void load();
  }

  const input = "w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#d41c3d]";

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-extrabold text-[#d41c3d]">Njoftimet push</h1>
        <p className="mt-2 text-gray-500">
          Dërgo lajmet më të rëndësishme direkt në telefonat dhe kompjuterët e lexuesve. Përdore me masë:
          1–3 njoftime në ditë, vetëm për lajme të rëndësishme, që lexuesit të mos i çaktivizojnë.
        </p>
      </div>

      {setupError && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 font-bold text-amber-800">{setupError}</div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Lexues me njoftime", value: stats?.total },
          { label: "Në telefon", value: stats?.mobile },
          { label: "Në kompjuter", value: stats?.desktop },
          { label: "Të rinj (7 ditë)", value: stats?.last7 },
        ].map((t) => (
          <div key={t.label} className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-xs font-extrabold uppercase tracking-wide text-gray-400">{t.label}</p>
            <p className="mt-1 text-3xl font-extrabold tabular-nums">{t.value ?? "—"}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-extrabold">Njoftim i ri</h2>

          <label className="block">
            <span className="mb-1.5 block text-sm font-bold text-gray-700">Zgjidh një lajm (plotëson fushat vetë)</span>
            <select className={input} defaultValue="" onChange={(e) => pickPost(e.target.value)}>
              <option value="" disabled>
                — Lajmet e fundit —
              </option>
              {posts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-bold text-gray-700">Titulli * <span className="font-normal text-gray-400">({title.length}/120)</span></span>
            <input className={input} value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} placeholder="P.sh. LAJM I FUNDIT: ..." />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-bold text-gray-700">Teksti <span className="font-normal text-gray-400">({body.length}/300)</span></span>
            <textarea className={`${input} min-h-24`} value={body} maxLength={300} onChange={(e) => setBody(e.target.value)} />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-bold text-gray-700">Linku (ku hapet)</span>
              <input className={input} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="/emri-i-lajmit" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-bold text-gray-700">Foto (opsionale)</span>
              <input className={input} value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://..." />
            </label>
          </div>

          {message && (
            <div className={`rounded-xl px-4 py-3 text-sm font-bold ${message.ok ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
              {message.text}
            </div>
          )}

          <button
            type="button"
            onClick={send}
            disabled={sending || !title.trim() || !!setupError}
            className="rounded-xl bg-[#d41c3d] px-6 py-3 font-extrabold text-white transition hover:bg-[#b51632] disabled:opacity-50"
          >
            {sending ? "Duke dërguar..." : <><LineIcon name="bell" /> Dërgo te {stats?.total ?? 0} lexues</>}
          </button>
        </div>

        {/* Pamja paraprake */}
        <div className="space-y-3">
          <p className="text-xs font-extrabold uppercase tracking-wide text-gray-400">Si duket në telefon</p>
          <div className="rounded-3xl bg-gradient-to-b from-slate-700 to-slate-900 p-4">
            <div className="rounded-2xl bg-white/90 p-3 shadow-lg backdrop-blur">
              <div className="flex items-start gap-3">
                <img src="/icon-192.png" alt="" className="h-9 w-9 rounded-lg" />
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between text-[11px] font-semibold text-gray-500">
                    <span>TEMPULLI</span>
                    <span>tani</span>
                  </div>
                  <p className="line-clamp-2 text-sm font-bold text-gray-900">{title || "Titulli i njoftimit"}</p>
                  <p className="line-clamp-2 text-[13px] text-gray-700">{body || "Teksti i shkurtër shfaqet këtu."}</p>
                </div>
              </div>
              {image && <img src={image} alt="" className="mt-2 max-h-36 w-full rounded-xl object-cover" />}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="mb-3 text-lg font-extrabold">Historiku</h2>
        {logs.length === 0 ? (
          <p className="text-sm text-gray-400">Ende nuk është dërguar asnjë njoftim.</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {logs.map((l) => (
              <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <span className="min-w-0 flex-1 truncate font-bold">{l.title}</span>
                <span className="text-gray-500">
                  {new Date(l.created_at).toLocaleString("sq-AL")} · <b className="text-gray-800">{l.sent}</b> dërguar
                  {l.failed ? ` · ${l.failed} dështuan` : ""}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
