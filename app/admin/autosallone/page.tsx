"use client";
/* Admin: miratimi i autosalloneve */
import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";
import type { Dealer } from "../../../lib/marketplace";

import LineIcon from "../../../components/LineIcon";
export default function Page() {
  const [list, setList] = useState<Dealer[]>([]);
  const [msg, setMsg] = useState("");

  async function load() {
    const { data, error } = await supabase.from("autosallone").select("*").order("created_at", { ascending: false });
    if (error) setMsg(error.message.includes("autosallone") ? "Ekzekuto SQL 19 (19-autosallone.sql) në Supabase." : error.message);
    setList((data as Dealer[]) || []);
  }
  useEffect(() => {
    load();
  }, []);

  async function setStatus(id: string, status: Dealer["status"]) {
    const { error } = await supabase.from("autosallone").update({ status }).eq("id", id);
    if (error) return setMsg(error.message);
    load();
  }

  const badge = (s: string) => (s === "approved" ? "bg-green-100 text-green-800" : s === "pending" ? "bg-amber-100 text-amber-800" : "bg-gray-200 text-gray-700");

  return (
    <div>
      <h1 className="text-3xl font-extrabold"><LineIcon name="car" /> Autosallonet</h1>
      <p className="mt-1 text-gray-500">Miratoje autosallonin pasi të verifikosh që është biznes i vërtetë (thirr numrin ose kontrollo Facebook-un).</p>
      {msg && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{msg}</p>}
      <div className="mt-6 grid gap-3">
        {list.length === 0 && <p className="text-gray-500">Ende s&apos;ka regjistrime.</p>}
        {list.map((d) => (
          <div key={d.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm">
            <div>
              <p className="font-extrabold">
                {d.name} <span className={`ml-2 rounded-full px-2 py-0.5 text-xs font-bold ${badge(d.status)}`}>{d.status}</span>
              </p>
              <p className="text-sm text-gray-500"><LineIcon name="pin" /> {d.address ? `${d.address}, ` : ""}{d.city} · <LineIcon name="phone" /> {d.phone}</p>
              {d.description && <p className="mt-1 max-w-2xl text-sm text-gray-600">{d.description}</p>}
            </div>
            <div className="flex gap-2">
              {d.status !== "approved" && <button onClick={() => setStatus(d.id, "approved")} className="rounded-xl bg-green-600 px-4 py-2 text-sm font-bold text-white">Mirato</button>}
              {d.status !== "rejected" && <button onClick={() => setStatus(d.id, "rejected")} className="rounded-xl border px-4 py-2 text-sm font-bold">Refuzo</button>}
              {d.status === "approved" && <a href={`/autosallone/${d.slug}`} target="_blank" className="rounded-xl border px-4 py-2 text-sm font-bold">Shiko ↗</a>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
