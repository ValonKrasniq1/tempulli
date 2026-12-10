"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";
import { eventParts, eventTime, type EventItem } from "../lib/events";

import LineIcon from "./LineIcon";
/* Eventet ne ballina: tempulli.info (te gjitha) dhe Tempulli Tech (Tech para te tjerave).
   Kur s'ka evente, del ftesa "Shpall eventin tënd". */
export default function EventsStrip({ tech = false, className = "" }: { tech?: boolean; className?: string }) {
  const [items, setItems] = useState<EventItem[] | null>(null);
  const accent = tech ? "#22c55e" : "#D41C3D";

  useEffect(() => {
    let on = true;
    const since = new Date(Date.now() - 12 * 3600 * 1000).toISOString();
    supabase
      .from("events")
      .select("id,title,category,city,venue,starts_at,ends_at,url,image_url,description,organizer,price,featured")
      .eq("status", "approved")
      .gte("starts_at", since)
      .order("starts_at", { ascending: true })
      .limit(20)
      .then(({ data }) => {
        if (!on) return;
        let list = (data as EventItem[] | null) || [];
        // te vecuarat perpara; ne Tech, eventet Tech perpara
        list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured) || (tech ? Number(b.category === "Tech") - Number(a.category === "Tech") : 0));
        setItems(list.slice(0, 4).sort((a, b) => a.starts_at.localeCompare(b.starts_at)));
      });
    return () => { on = false; };
  }, [tech]);

  if (items === null) return null;
  const all = tech ? "/evente?kategoria=tech" : "/evente";

  return (
    <section aria-label="Eventet në Kosovë" className={className}>
      <div className="flex items-end justify-between gap-3">
        <h2 className={`${tech ? "tp-t-mega tp-t-title text-4xl sm:text-5xl" : "tp-box-title text-2xl font-black"}`}>
          Eventet{tech ? "" : " në Kosovë"}
        </h2>
        <Link href={all} className="text-sm font-bold" style={{ color: accent }}>Të gjitha →</Link>
      </div>

      {items.length === 0 ? (
        <Link href="/evente/propozo" className={`mt-4 flex items-center justify-between gap-4 rounded-2xl p-5 ${tech ? "tp-t-card" : "tp-box"}`}>
          <span>
            <span className={`block font-extrabold ${tech ? "tp-t-title" : "tp-box-title"}`}>Organizon një event në Kosovë?</span>
            <span className={`mt-1 block text-sm ${tech ? "tp-t-muted" : "tp-box-text"}`}>Shpalle falas në kalendarin e Tempullit: konferenca, koncerte, punëtori, festivale.</span>
          </span>
          <span className="tp-t-white shrink-0 rounded-full px-4 py-2 text-sm font-bold text-white" style={{ background: accent }}>+ Shpall</span>
        </Link>
      ) : (
        <div className="-mx-4 mt-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:px-0 lg:grid-cols-4">
          {items.map((e) => {
            const p = eventParts(e.starts_at);
            return (
              <Link key={e.id} href={e.url || all} target={e.url ? "_blank" : undefined} rel={e.url ? "noopener noreferrer nofollow" : undefined}
                className={`flex w-[78%] shrink-0 snap-start gap-3 rounded-2xl p-4 sm:w-auto ${tech ? "tp-t-card" : "tp-box"}`}>
                <span className="flex w-14 shrink-0 flex-col items-center justify-center rounded-xl py-2 text-center" style={{ background: `${accent}22`, color: accent }}>
                  <span className="text-[10px] font-extrabold uppercase">{p.wd}</span>
                  <span className={`text-2xl font-black leading-none ${tech ? "tp-t-title" : "tp-box-title"}`}>{p.day}</span>
                  <span className="text-[10px] font-bold uppercase">{p.mon}</span>
                </span>
                <span className="min-w-0">
                  <span className="text-[11px] font-extrabold uppercase tracking-wide" style={{ color: accent }}>{e.featured && <LineIcon name="star" className="mr-1" />}{e.category}</span>
                  <span className={`mt-0.5 line-clamp-2 block font-extrabold leading-snug ${tech ? "tp-t-title" : "tp-box-title"}`}>{e.title}</span>
                  <span className={`mt-1 block text-xs ${tech ? "tp-t-muted" : "tp-box-text"}`}>{eventTime(e.starts_at)} · {e.city}</span>
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
