"use client";

import { useEffect, useState } from "react";
import { supabase } from "./supabase";

export type ActiveBanner = {
  id: number;
  title: string;
  image_url: string | null;
  link_url: string | null;
};

type Row = ActiveBanner & { is_exclusive?: boolean | null; duration_seconds?: number | null; sort_order?: number | null };

/** Baneri aktual i nje pozicioni (ON dhe brenda datave).
 *  Kur ka disa banera, nderrohen me rotacion sipas kohes se caktuar ne admin (min 5s);
 *  baneri "Exclusive" shfaqet vete. Rotacioni fillon nga nje baner i rastesishem (shanse te barabarta). */
export function useActiveBanner(position: string, requireImage = true) {
  const [list, setList] = useState<Row[]>([]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    let active = true;
    const now = new Date().toISOString();

    supabase
      .from("ad_banners")
      .select("id,title,image_url,link_url,is_exclusive,duration_seconds,sort_order")
      .eq("position", position)
      .eq("is_active", true)
      .or(`start_date.is.null,start_date.lte.${now}`)
      .or(`end_date.is.null,end_date.gt.${now}`)
      .order("id", { ascending: false })
      .then(({ data }) => {
        if (!active) return;
        const rows = ((data as Row[] | null) || []).filter((r) => !requireImage || r.image_url);
        const exclusive = rows.find((r) => r.is_exclusive);
        const ordered = exclusive ? [exclusive] : rows.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0) || b.id - a.id);
        setIndex(ordered.length > 1 ? Math.floor(Math.random() * ordered.length) : 0);
        setList(ordered);
      });

    return () => {
      active = false;
    };
  }, [position, requireImage]);

  const current = list.length ? list[index % list.length] : null;

  useEffect(() => {
    if (list.length < 2 || !current) return;
    const seconds = Math.max(5, current.duration_seconds || 10);
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % list.length), seconds * 1000);
    return () => window.clearTimeout(t);
  }, [list, current, index]);

  return current ? ({ id: current.id, title: current.title, image_url: current.image_url, link_url: current.link_url } as ActiveBanner) : null;
}

export function safeBannerLink(value?: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}
