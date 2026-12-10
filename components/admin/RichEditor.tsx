"use client";

/* Editori i lajmit (si WordPress, por i thjeshte): shirit me butona, foto dhe YouTube brenda tekstit,
   pamje paraprake, numri i fjaleve dhe koha e leximit. Ruhet si tekst me format te thjeshte. */

import { useRef, useState } from "react";
import { supabase } from "../../lib/supabase";
import ArticleBody from "../ArticleBody";

import LineIcon from "../LineIcon";
type Props = { value: string; onChange: (v: string) => void };

export default function RichEditor({ value, onChange }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<"shkruaj" | "shiko">("shkruaj");
  const [uploading, setUploading] = useState(false);

  const words = value.trim() ? value.trim().split(/\s+/).length : 0;
  const minutes = Math.max(1, Math.round(words / 200));

  function apply(fn: (sel: string) => { text: string; select?: [number, number] }, block = false) {
    const el = ref.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const before = value.slice(0, start);
    const sel = value.slice(start, end);
    const after = value.slice(end);
    const { text, select } = fn(sel);
    const pre = block && before && !before.endsWith("\n\n") ? (before.endsWith("\n") ? "\n" : "\n\n") : "";
    const post = block && after && !after.startsWith("\n\n") ? (after.startsWith("\n") ? "\n" : "\n\n") : "";
    const next = before + pre + text + post + after;
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      const base = start + pre.length;
      if (select) el.setSelectionRange(base + select[0], base + select[1]);
      else el.setSelectionRange(base + text.length, base + text.length);
    });
  }

  const wrap = (mark: string, ph: string) =>
    apply((s) => {
      const t = s || ph;
      return { text: `${mark}${t}${mark}`, select: [mark.length, mark.length + t.length] };
    });

  const prefixLines = (pfx: (i: number) => string, ph: string) =>
    apply((s) => {
      const lines = (s || ph).split("\n");
      return { text: lines.map((l, i) => pfx(i) + l.replace(/^(\s*([-*•]|\d+[.)]|>|#{2,3})\s+)/, "")).join("\n") };
    }, true);

  function link() {
    const url = prompt("Linku (https://…)");
    if (!url) return;
    apply((s) => {
      const t = s || "teksti i linkut";
      return { text: `[${t}](${url.trim()})`, select: [1, 1 + t.length] };
    });
  }

  function youtube() {
    const url = prompt("Linku i videos në YouTube");
    if (url) apply(() => ({ text: url.trim() }), true);
  }

  async function uploadImage(file: File) {
    setUploading(true);
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
    const path = `posts/content-${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("news-images").upload(path, file);
    setUploading(false);
    if (error) return alert("Gabim gjatë ngarkimit të fotos: " + error.message);
    const url = supabase.storage.from("news-images").getPublicUrl(path).data.publicUrl;
    const caption = prompt("Përshkrimi / burimi i fotos (opsional)") || "";
    apply(() => ({ text: `![${caption.replace(/[\[\]]/g, "")}](${url})` }), true);
  }

  function onKey(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (!(e.ctrlKey || e.metaKey)) return;
    const k = e.key.toLowerCase();
    if (k === "b") {
      e.preventDefault();
      wrap("**", "tekst i trashë");
    } else if (k === "i") {
      e.preventDefault();
      wrap("*", "tekst i pjerrët");
    } else if (k === "k") {
      e.preventDefault();
      link();
    }
  }

  const btn = "flex h-9 min-w-9 items-center justify-center rounded-lg px-2.5 text-sm font-bold text-gray-700 hover:bg-white hover:shadow-sm disabled:opacity-40";

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="flex flex-wrap items-center gap-1 border-b border-gray-200 bg-gray-50 px-2 py-1.5">
        <div className="mr-2 flex rounded-lg bg-gray-200/70 p-0.5">
          {(["shkruaj", "shiko"] as const).map((t) => (
            <button key={t} type="button" onClick={() => setTab(t)} className={`rounded-md px-3 py-1.5 text-xs font-extrabold ${tab === t ? "bg-white text-gray-950 shadow-sm" : "text-gray-500"}`}>
              {t === "shkruaj" ? "Shkruaj" : "Shiko"}
            </button>
          ))}
        </div>
        {tab === "shkruaj" && (
          <>
            <button type="button" className={btn} title="I trashë (Ctrl+B)" onClick={() => wrap("**", "tekst i trashë")}><b>B</b></button>
            <button type="button" className={btn} title="I pjerrët (Ctrl+I)" onClick={() => wrap("*", "tekst i pjerrët")}><i>I</i></button>
            <span className="mx-1 h-5 w-px bg-gray-200" />
            <button type="button" className={btn} title="Nëntitull" onClick={() => prefixLines(() => "## ", "Nëntitull")}>H2</button>
            <button type="button" className={btn} title="Nëntitull i vogël" onClick={() => prefixLines(() => "### ", "Nëntitull")}>H3</button>
            <button type="button" className={btn} title="Listë me pika" onClick={() => prefixLines(() => "- ", "Pika e parë")}>• Listë</button>
            <button type="button" className={btn} title="Listë me numra" onClick={() => prefixLines((i) => `${i + 1}. `, "Pika e parë")}>1. Listë</button>
            <button type="button" className={btn} title="Citat" onClick={() => prefixLines(() => "> ", "Citati")}>❝ Citat</button>
            <span className="mx-1 h-5 w-px bg-gray-200" />
            <button type="button" className={btn} title="Link (Ctrl+K)" onClick={link}><LineIcon name="link" /> Link</button>
            <button type="button" className={btn} title="Foto brenda tekstit" disabled={uploading} onClick={() => fileRef.current?.click()}>{uploading ? "Duke ngarkuar…" : <><LineIcon name="image" /> Foto</>}</button>
            <button type="button" className={btn} title="Video nga YouTube" onClick={youtube}>▶ YouTube</button>
            <button type="button" className={btn} title="Vijë ndarëse" onClick={() => apply(() => ({ text: "---" }), true)}>―</button>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) void uploadImage(f);
              }}
            />
          </>
        )}
      </div>

      {tab === "shkruaj" ? (
        <textarea
          ref={ref}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKey}
          placeholder={"Shkruaj lajmin këtu…\n\nRresht bosh = paragraf i ri. Përdor butonat lart për nëntituj, lista, citate, foto dhe video."}
          rows={18}
          className="block w-full resize-y p-4 text-[16px] leading-relaxed text-gray-900 outline-none"
        />
      ) : (
        <div className="min-h-[380px] p-5 text-[17px] leading-[1.8] text-gray-800">
          {value.trim() ? <ArticleBody text={value} /> : <p className="text-gray-400">Ende s’ka tekst.</p>}
        </div>
      )}

      <div className="flex flex-wrap justify-between gap-2 border-t border-gray-100 bg-gray-50 px-4 py-2 text-xs font-semibold text-gray-500">
        <span>{words} fjalë · ~{minutes} min lexim</span>
        <span>Ctrl+B i trashë · Ctrl+I i pjerrët · Ctrl+K link</span>
      </div>
    </div>
  );
}
