"use client";
/* Tempulli+ ne ballinë: eventet dhe podcastet. Del VETEM kur ka permbajtje
   (i shton admini te /admin/tech -> Tempulli+). */
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import type { PlusItem } from "../lib/tech";

import LineIcon from "./LineIcon";
export default function PlusStrip() {
  const [items, setItems] = useState<PlusItem[]>([]);

  useEffect(() => {
    let on = true;
    supabase
      .from("tempulli_plus")
      .select("*")
      .eq("published", true)
      .order("created_at", { ascending: false })
      .limit(8)
      .then(({ data }) => {
        if (!on) return;
        const now = Date.now() - 6 * 3600_000;
        // Eventet qe kane kaluar nuk dalin me
        setItems(((data as PlusItem[] | null) || []).filter((p) => p.kind !== "event" || !p.starts_at || new Date(p.starts_at).getTime() > now));
      });
    return () => {
      on = false;
    };
  }, []);

  if (!items.length) return null;

  return (
    <section aria-label="Tempulli+">
      <h2 className="tp-box-title text-2xl font-black">
        Tempulli<span className="text-[#D41C3D]">+</span> <span className="tp-box-text text-base font-semibold">Eventet & Podcast</span>
      </h2>
      <div className="-mx-4 mt-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0 [scrollbar-width:none]">
        {items.slice(0, 6).map((p) => (
          <a
            key={p.id}
            href={p.url || undefined}
            target={p.url ? "_blank" : undefined}
            rel="noopener noreferrer"
            className="tp-box w-[78%] shrink-0 snap-start overflow-hidden rounded-2xl sm:w-auto"
          >
            {p.image_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.image_url} alt="" loading="lazy" className="aspect-[16/9] w-full object-cover" />
            )}
            <div className="p-4">
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#D41C3D]">{p.kind === "event" ? <><LineIcon name="calendar" /> Event</> : <><LineIcon name="mic" /> Podcast</>}</p>
              <p className="tp-box-title mt-1 line-clamp-2 font-extrabold">{p.title}</p>
              <p className="tp-box-text mt-1 text-sm">
                {[p.place, p.starts_at ? new Date(p.starts_at).toLocaleString("sq-AL", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) : null]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              {p.url && <p className="mt-2 text-sm font-bold text-[#D41C3D]">{p.kind === "event" ? "Më shumë →" : "▶ Dëgjo"}</p>}
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
