"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

import LineIcon from "../../../components/LineIcon";
type Row = { id: number; kind: string; path: string; detail: string; referrer: string | null; hits: number; last_seen: string };

export default function ErrorsAdminPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [tab, setTab] = useState<"404" | "gabim">("404");
  const [msg, setMsg] = useState("");

  async function load() {
    const { data, error } = await supabase
      .from("site_errors")
      .select("id,kind,path,detail,referrer,hits,last_seen")
      .order("hits", { ascending: false })
      .limit(300);
    if (error) return setMsg("Ekzekuto SQL-në 13 (gabimet) në Supabase që të aktivizohet kjo faqe.");
    setRows((data as Row[]) || []);
  }

  useEffect(() => {
    void load();
  }, []);

  async function clear(id: number) {
    await supabase.from("site_errors").delete().eq("id", id);
    void load();
  }

  const list = rows.filter((r) => r.kind === tab);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-3xl font-black text-gray-950">Gabimet e faqes</h1>
        <p className="mt-1 text-gray-500">Adresat që nuk u gjetën (404) dhe faqet që dështuan, me numrin e herëve dhe nga erdhi lexuesi.</p>
      </div>
      {msg && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{msg}</p>}

      <div className="flex gap-2">
        {(["404", "gabim"] as const).map((k) => (
          <button key={k} type="button" onClick={() => setTab(k)} className={`rounded-xl px-5 py-2.5 text-sm font-bold ${tab === k ? "bg-[#d41c3d] text-white" : "border border-gray-200 text-gray-700"}`}>
            {k === "404" ? "404 · Nuk u gjet" : "Gabime"} ({rows.filter((r) => r.kind === k).length})
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-sm">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Adresa</th>
              <th className="px-4 py-3">{tab === "404" ? "Erdhi nga" : "Gabimi"}</th>
              <th className="px-4 py-3">Herë</th>
              <th className="px-4 py-3">Hera e fundit</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">Asnjë e regjistruar. <LineIcon name="thumb" /></td></tr>
            )}
            {list.map((r) => (
              <tr key={r.id} className="border-t border-gray-100 text-gray-800">
                <td className="max-w-[320px] break-all px-4 py-3 font-semibold">
                  <a href={r.path} target="_blank" rel="noreferrer" className="hover:text-[#d41c3d]">{r.path}</a>
                </td>
                <td className="max-w-[280px] break-all px-4 py-3 text-gray-500">{tab === "404" ? r.referrer || "Direkt / e panjohur" : r.detail || "—"}</td>
                <td className="px-4 py-3 font-bold">{r.hits}</td>
                <td className="whitespace-nowrap px-4 py-3 text-gray-500">{new Date(r.last_seen).toLocaleString("sq-AL", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</td>
                <td className="px-4 py-3 text-right">
                  <button type="button" onClick={() => clear(r.id)} className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-bold text-gray-600 hover:border-[#d41c3d] hover:text-[#d41c3d]">U rregullua</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
