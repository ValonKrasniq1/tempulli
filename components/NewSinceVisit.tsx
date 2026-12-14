"use client";
/* "5 lajme të reja që kur ishe këtu" – arsye e qetë për t'u rikthyer. Pa pop-up: shiritth i vogël poshtë, zhduket vetë. */
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

const KEY = "tp-last-visit";

export default function NewSinceVisit() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let last = 0;
    try {
      last = Number(localStorage.getItem(KEY)) || 0;
      localStorage.setItem(KEY, String(Date.now()));
    } catch {}
    // vetem nese ka kaluar se paku 30 minuta nga vizita e fundit
    if (!last || Date.now() - last < 30 * 60e3) return;
    let alive = true;
    supabase
      .from("posts")
      .select("id", { count: "exact", head: true })
      .eq("status", "published")
      .gt("created_at", new Date(last).toISOString())
      .then(({ count: c }) => {
        if (alive && c && c > 0) setCount(c);
      });
    const t = setTimeout(() => alive && setCount(0), 12000);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, []);

  if (!count) return null;
  return (
    <div className="fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 lg:bottom-8">
      <div className="flex items-center gap-2 rounded-full bg-[#1b1e22] py-1.5 pl-4 pr-1.5 text-sm text-white shadow-2xl ring-1 ring-white/10">
        <span className="tp-live-dot" aria-hidden="true" style={{ width: 8, height: 8 }} />
        <span>
          <b>{count > 99 ? "99+" : count}</b> {count === 1 ? "lajm i ri" : "lajme të reja"} që kur ishe këtu
        </span>
        <Link href="/lajmet" onClick={() => setCount(0)} className="rounded-full bg-[#D41C3D] px-3 py-1.5 text-xs font-bold text-white">Shiko</Link>
        <button type="button" onClick={() => setCount(0)} className="px-2 text-white/50" aria-label="Mbyll">✕</button>
      </div>
    </div>
  );
}
