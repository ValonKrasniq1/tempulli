"use client";

import { useEffect, useState } from "react";
import { supabase } from "./supabase";

export type ActiveBanner = {
  id: number;
  title: string;
  image_url: string | null;
  link_url: string | null;
};

/** Returns the newest banner for a position that is ON and inside its date range.
 *  (The database policy also hides expired/inactive banners from the public.) */
export function useActiveBanner(position: string) {
  const [banner, setBanner] = useState<ActiveBanner | null>(null);

  useEffect(() => {
    let active = true;
    const now = new Date().toISOString();

    supabase
      .from("ad_banners")
      .select("id,title,image_url,link_url")
      .eq("position", position)
      .eq("is_active", true)
      .or(`start_date.is.null,start_date.lte.${now}`)
      .or(`end_date.is.null,end_date.gt.${now}`)
      .order("id", { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (active) setBanner((data as ActiveBanner) || null);
      });

    return () => {
      active = false;
    };
  }, [position]);

  return banner;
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
