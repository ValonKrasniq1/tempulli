"use client";
/* Admin: 🎨 Postime & Story – shabllonet e Tempullit per rrjetet sociale */
import { useEffect, useMemo, useState } from "react";
import { supabase } from "../../../lib/supabase";
import SocialStudio, { type StudioPost } from "../../../components/admin/SocialStudio";

import LineIcon from "../../../components/LineIcon";
type Row = StudioPost & { id: number; created_at: string };

export default function Page() {
  const [rows, setRows] = useState<Row[]>([]);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<StudioPost | null>(null);

  useEffect(() => {
    supabase
      .from("posts")
      .select("id,title,slug,category,lead,image_url,is_breaking,tags,created_at")
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(60)
      .then(({ data }) => setRows((data as Row[] | null) || []));
  }, []);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? rows.filter((r) => r.title.toLowerCase().includes(s)) : rows;
  }, [rows, q]);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold"><LineIcon name="palette" /> Postime & Story</h1>
          <p className="mt-1 text-gray-500">Zgjidh lajmin dhe bëje postim (1080×1350), story (1080×1920) ose katror me shabllonet e Tempullit.</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen({ title: "Titulli i postimit", category: "Kosova", lead: "" })}
          className="rounded-xl bg-[#d41c3d] px-4 py-3 text-sm font-extrabold text-white"
        >
          + Postim i ri pa lajm
        </button>
      </div>

      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Kërko lajmin…" className="mt-5 w-full rounded-xl border border-gray-300 bg-white p-3" />

      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((r) => (
          <button key={r.id} type="button" onClick={() => setOpen(r)} className="flex gap-3 rounded-2xl bg-white p-3 text-left shadow-sm ring-1 ring-gray-100 hover:ring-[#d41c3d]">
            <span className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-gray-100">
              {r.image_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={r.image_url} alt="" className="h-full w-full object-cover" loading="lazy" />
              )}
            </span>
            <span className="min-w-0">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#d41c3d]">{r.category}</span>
              <span className="line-clamp-3 block text-sm font-bold">{r.title}</span>
              <span className="mt-1 block text-xs text-gray-400">{new Date(r.created_at).toLocaleDateString("de-DE")}</span>
            </span>
          </button>
        ))}
      </div>

      {open && <SocialStudio post={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
