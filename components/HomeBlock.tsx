"use client";
/* Shfaq bllokun e ballines vetem kur admini e ka ndezur (site_settings). Lexim i vetem per gjithe faqen. */
import { useEffect, useState, type ReactNode } from "react";
import { supabase } from "../lib/supabase";
import { HOME_BLOCKS, type HomeBlockKey } from "../lib/homeBlocks";

let cache: Promise<Record<string, boolean>> | null = null;
function loadFlags() {
  if (!cache) {
    cache = Promise.resolve(
      supabase
        .from("site_settings")
        .select("key,value")
        .in("key", HOME_BLOCKS.map((b) => b.key))
    ).then(({ data }) => {
      const out: Record<string, boolean> = {};
      for (const b of HOME_BLOCKS) {
        const row = ((data as { key: string; value: string | null }[]) || []).find((r) => r.key === b.key);
        out[b.key] = row ? row.value === "on" : b.def;
      }
      return out;
    });
  }
  return cache;
}

export default function HomeBlock({ k, children }: { k: HomeBlockKey; children: ReactNode }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let alive = true;
    loadFlags().then((f) => alive && setOn(!!f[k]));
    return () => {
      alive = false;
    };
  }, [k]);
  return on ? <>{children}</> : null;
}
