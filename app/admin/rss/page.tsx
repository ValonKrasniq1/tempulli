"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";

import LineIcon from "../../../components/LineIcon";
type Source = { id: number; name: string; website: string | null; rss_url: string | null; is_active: boolean; lang?: string; auto_ai?: boolean; rubrika?: string | null };
type Item = { title: string; link: string; excerpt: string; date: string | null; image: string; source: string; lang: string; auto: boolean; rubrika: string };

const HIDDEN_KEY = "tempulli-rss-fshehur";

function ago(iso: string | null) {
  if (!iso) return "";
  const m = Math.round((Date.now() - Date.parse(iso)) / 60000);
  if (m < 60) return `${Math.max(1, m)} min`;
  if (m < 1440) return `${Math.round(m / 60)} orë`;
  return `${Math.round(m / 1440)} ditë`;
}

export default function RssAdminPage() {
  const router = useRouter();
  const [sources, setSources] = useState<Source[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [imported, setImported] = useState<Set<string>>(new Set());
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState("");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState({ name: "", website: "", rss_url: "" });

  async function loadSources() {
    let res: { data: unknown; error: unknown } = await supabase.from("news_sources").select("id,name,website,rss_url,is_active,lang,auto_ai,rubrika").order("name");
    if (res.error) res = await supabase.from("news_sources").select("id,name,website,rss_url,is_active").order("name");
    const { data, error } = res;
    if (error) return setMsg("Ekzekuto SQL-në 14 (burimet & RSS) në Supabase që të aktivizohet kjo faqe.");
    setSources((data as Source[]) || []);
  }

  const [autoDone, setAutoDone] = useState(false);
  useEffect(() => {
    if (!autoDone && sources.some((s) => s.is_active && s.rss_url)) {
      setAutoDone(true);
      void fetchAll();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sources]);

  useEffect(() => {
    void loadSources();
    try {
      setHidden(new Set(JSON.parse(localStorage.getItem(HIDDEN_KEY) || "[]")));
    } catch {}
  }, []);

  async function fetchAll() {
    const list = sources.filter((s) => s.is_active && s.rss_url);
    if (!list.length) return setMsg("Shto së paku një burim me link RSS (më poshtë).");
    setBusy(true);
    setErrors([]);
    setMsg("");
    const { data: sess } = await supabase.auth.getSession();
    const token = sess.session?.access_token || "";
    const results = await Promise.all(
      list.map(async (s) => {
        try {
          const res = await fetch("/api/rss", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            body: JSON.stringify({ url: s.rss_url }),
          });
          const json = await res.json();
          if (!res.ok) return { error: `${s.name}: ${json.error || "gabim"}`, items: [] as Item[] };
          if (json.feed && json.feed !== s.rss_url) await supabase.from("news_sources").update({ rss_url: json.feed }).eq("id", s.id);
          return {
            error: "",
            items: (json.items as Omit<Item, "source" | "lang" | "auto" | "rubrika">[]).map((i) => ({
              ...i,
              source: s.name,
              lang: s.lang || "sq",
              auto: !!s.auto_ai,
              rubrika: s.rubrika || "",
            })),
          };
        } catch {
          return { error: `${s.name}: nuk u lidh`, items: [] as Item[] };
        }
      })
    );
    const all = results.flatMap((r) => r.items).sort((a, b) => (Date.parse(b.date || "") || 0) - (Date.parse(a.date || "") || 0));
    setItems(all);
    setErrors(results.map((r) => r.error).filter(Boolean));
    const links = all.map((i) => i.link);
    if (links.length) {
      const { data } = await supabase.from("posts").select("source_url").in("source_url", links.slice(0, 300));
      setImported(new Set(((data as { source_url: string }[]) || []).map((d) => d.source_url)));
    }
    setBusy(false);
  }

  function hide(link: string) {
    const next = new Set(hidden);
    next.add(link);
    setHidden(next);
    try {
      localStorage.setItem(HIDDEN_KEY, JSON.stringify([...next].slice(-2000)));
    } catch {}
  }

  const [onlyLugina, setOnlyLugina] = useState(false);
  // Bujanoc / Preshevë / Medvegjë – shqip, serbisht (latinisht e cirilike)
  const LUGINA = /bujano|preshev|preševo|presevo|medveg|medveđ|medvedj|lugin|бујанов|прешев|медвеђ/i;

  function makeDraft(i: Item) {
    sessionStorage.setItem(
      "tempulli-rss-draft",
      JSON.stringify({ title: i.title, lead: i.excerpt, source_name: i.source, source_url: i.link, image: i.image })
    );
    router.push("/admin/articles?nga=rss");
  }

  async function addSource() {
    if (form.name.trim().length < 2) return setMsg("Shkruaj emrin e burimit.");
    const norm = (u: string) => (u.trim() && !/^https?:\/\//i.test(u.trim()) ? `https://${u.trim()}` : u.trim()) || null;
    const name = form.name.trim();
    const existing = sources.find((x) => x.name.toLowerCase() === name.toLowerCase());
    // nese burimi ekziston, vetem perditesohet (pa gabim "duplicate")
    const { error } = existing
      ? await supabase
          .from("news_sources")
          .update({ website: norm(form.website) ?? existing.website, rss_url: norm(form.rss_url) ?? existing.rss_url })
          .eq("id", existing.id)
      : await supabase.from("news_sources").insert({ name, website: norm(form.website), rss_url: norm(form.rss_url) });
    if (error) return setMsg("Gabim: " + error.message);
    setMsg("");
    setForm({ name: "", website: "", rss_url: "" });
    void loadSources();
  }

  const [gq, setGq] = useState({ words: "", lang: "sq" });
  async function addGoogleSearch() {
    const words = gq.words.trim();
    if (words.length < 3) return setMsg("Shkruaj fjalët që do t'i kërkosh.");
    const edition = gq.lang === "sr" ? "hl=sr&gl=RS&ceid=RS:sr" : gq.lang === "en" ? "hl=en-US&gl=US&ceid=US:en" : "hl=sq&gl=AL&ceid=AL:sq";
    const q = words.split(",").map((w) => w.trim()).filter(Boolean).map((w) => (w.includes(" ") ? `"${w}"` : w)).join(" OR ");
    const url = `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&${edition}`;
    const name = `Google News · ${words.slice(0, 40)}`;
    let { error } = await supabase.from("news_sources").insert({ name, website: "https://news.google.com", rss_url: url, lang: gq.lang });
    if (error) ({ error } = await supabase.from("news_sources").insert({ name, website: "https://news.google.com", rss_url: url }));
    if (error) return setMsg("Gabim: " + error.message);
    setGq({ words: "", lang: gq.lang });
    setMsg("");
    void loadSources();
  }

  async function updateSource(s: Source, patch: Partial<Source>) {
    await supabase.from("news_sources").update(patch).eq("id", s.id);
    void loadSources();
  }

  async function removeSource(s: Source) {
    if (!confirm(`Ta heq burimin "${s.name}"? Lajmet e vjetra me këtë burim nuk preken.`)) return;
    await supabase.from("news_sources").delete().eq("id", s.id);
    void loadSources();
  }

  const visible = useMemo(
    () =>
      items.filter(
        (i) => !hidden.has(i.link) && (!filter || i.source === filter) && (!onlyLugina || LUGINA.test(`${i.title} ${i.excerpt}`))
      ),
    [items, hidden, filter, onlyLugina] // eslint-disable-line react-hooks/exhaustive-deps
  );
  const input = "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-900 outline-none focus:border-[#d41c3d]";

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-950">Burimet & RSS</h1>
          <p className="mt-1 max-w-2xl text-gray-500">
            Lajmet e burimeve vijnë këtu. Zgjedh lajmin, e përshtat me fjalët e tua dhe e publikon. "Vetëm Lugina" tregon lajmet për Bujanocin, Preshevën dhe Medvegjën.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setOnlyLugina((v) => !v)} className={`rounded-xl px-5 py-3 font-bold ${onlyLugina ? "bg-gray-950 text-white" : "border border-gray-300 text-gray-800"}`}>
            {onlyLugina ? "✓ Vetëm Lugina" : "Vetëm Lugina"}
          </button>
          <button type="button" onClick={fetchAll} disabled={busy} className="rounded-xl bg-[#d41c3d] px-6 py-3 font-bold text-white disabled:opacity-50">
            {busy ? "Duke marrë lajmet..." : "↻ Merr lajmet e reja"}
          </button>
        </div>
      </div>

      {msg && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{msg}</p>}
      {errors.length > 0 && (
        <div className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {errors.map((e) => <p key={e}><LineIcon name="alert" /> {e}</p>)}
        </div>
      )}

      {/* Lajmet */}
      {items.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {["", ...Array.from(new Set(items.map((i) => i.source)))].map((s) => (
              <button key={s || "all"} type="button" onClick={() => setFilter(s)} className={`rounded-full px-4 py-2 text-sm font-bold ${filter === s ? "bg-gray-950 text-white" : "border border-gray-200 text-gray-700"}`}>
                {s || "Të gjitha"} ({items.filter((i) => !hidden.has(i.link) && (!s || i.source === s)).length})
              </button>
            ))}
          </div>
          {visible.map((i) => (
            <article key={i.link} className="flex gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
              {i.image ? (
                <img src={i.image} alt="" className="hidden h-24 w-36 shrink-0 rounded-lg object-cover sm:block" />
              ) : (
                <div className="hidden h-24 w-36 shrink-0 rounded-lg bg-gray-100 sm:block" />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-gray-500">
                  <span className="text-[#d41c3d]">{i.source}</span> · {ago(i.date)}
                  {i.lang !== "sq" && <span className="ml-2 rounded-full bg-blue-50 px-2 py-0.5 text-blue-700">{i.lang === "en" ? "anglisht" : "serbisht"}</span>}
                  {LUGINA.test(`${i.title} ${i.excerpt}`) && <span className="ml-2 rounded-full bg-red-50 px-2 py-0.5 text-[#d41c3d]">Lugina</span>}
                  {imported.has(i.link) && <span className="ml-2 rounded-full bg-green-100 px-2 py-0.5 text-green-700">✓ E ke marrë</span>}
                </p>
                <h3 className="mt-1 font-extrabold leading-snug text-gray-950">{i.title}</h3>
                {i.excerpt && <p className="mt-1 line-clamp-2 text-sm text-gray-600">{i.excerpt}</p>}
                <div className="mt-3 flex flex-wrap gap-2">
                  {i.lang !== "sq" && (
                    <a href={`https://translate.google.com/translate?sl=auto&tl=sq&u=${encodeURIComponent(i.link)}`} target="_blank" rel="noreferrer" className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-bold text-gray-700">
                      Lexoje në shqip ↗
                    </a>
                  )}
                  <button type="button" onClick={() => makeDraft(i)} className="rounded-lg bg-[#d41c3d] px-4 py-2 text-sm font-bold text-white"><LineIcon name="inbox" /> Merr lajmin</button>
                  <a href={i.link} target="_blank" rel="noreferrer" className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-bold text-gray-700">Lexo origjinalin ↗</a>
                  <button type="button" onClick={() => hide(i.link)} className="rounded-lg px-4 py-2 text-sm font-bold text-gray-400 hover:text-gray-700">Injoro</button>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Burimet */}
      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-extrabold text-gray-950">Burimet</h2>
        <p className="mt-1 text-sm text-gray-500">
          Për burimet që janë në listë: ngjit adresën e faqes te fusha pranë emrit dhe kliko jashtë fushës. Rreshti i parë është vetëm për të shtuar një burim të <b>ri</b>.
        </p>
        <div className="mt-4 grid gap-2 md:grid-cols-[1fr_1fr_1.4fr_auto]">
          <input className={input} placeholder="Emri (p.sh. Euronews Albania)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className={input} placeholder="Faqja (https://…)" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
          <input className={input} placeholder="Linku RSS (https://…/feed)" value={form.rss_url} onChange={(e) => setForm({ ...form, rss_url: e.target.value })} />
          <button type="button" onClick={addSource} className="rounded-xl bg-gray-950 px-5 py-3 font-bold text-white">Shto</button>
        </div>
        <div className="mt-5 rounded-xl border border-dashed border-gray-300 bg-gray-50 p-4">
          <p className="text-sm font-extrabold text-gray-800"><LineIcon name="search" /> Kërko në Google News (nga të gjitha portalet)</p>
          <p className="mt-1 text-xs text-gray-500">Shkruaj fjalët me presje, p.sh. <i>Bujanoc, Preshevë, Medvegjë</i> ose <i>Бујановац, Прешево</i>. Krijohet burim që mbledh çdo lajm me këto fjalë.</p>
          <div className="mt-3 grid gap-2 md:grid-cols-[1fr_auto_auto]">
            <input className={input} value={gq.words} onChange={(e) => setGq({ ...gq, words: e.target.value })} placeholder="Bujanoc, Preshevë, Medvegjë" />
            <select className={input} value={gq.lang} onChange={(e) => setGq({ ...gq, lang: e.target.value })} aria-label="Gjuha e lajmeve">
              <option value="sq">Shqip</option>
              <option value="sr">Serbisht</option>
              <option value="en">Anglisht</option>
            </select>
            <button type="button" onClick={addGoogleSearch} className="rounded-xl bg-gray-950 px-5 py-3 font-bold text-white">Shto kërkimin</button>
          </div>
        </div>

        <ul className="mt-5 divide-y divide-gray-100">
          {sources.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center gap-3 py-3">
              <span className="min-w-[160px] font-bold text-gray-900">{s.name}</span>
              <input
                className="min-w-[220px] flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700"
                defaultValue={s.rss_url || ""}
                placeholder="Linku RSS ose thjesht faqja (p.sh. https://euronews.al) – e gjen vetë"
                onBlur={(e) => {
                  let v = e.target.value.trim();
                  if (v && !/^https?:\/\//i.test(v)) v = `https://${v}`;
                  if (v !== (s.rss_url || "")) void updateSource(s, { rss_url: v || null });
                }}
                aria-label={`RSS për ${s.name}`}
              />
              <button type="button" onClick={() => updateSource(s, { is_active: !s.is_active })} className={`rounded-lg px-3 py-2 text-xs font-bold ${s.is_active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                {s.is_active ? "ON" : "OFF"}
              </button>
              <button type="button" onClick={() => removeSource(s)} className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-bold text-red-600">Hiq</button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
