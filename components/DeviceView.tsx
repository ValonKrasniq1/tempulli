"use client";
/* Numeron shikimet e telefonit (per "Më të kërkuarit"), nje here per sesion */
import { useEffect } from "react";
import { supabase } from "../lib/supabase";

export default function DeviceView({ slug }: { slug: string }) {
  useEffect(() => {
    try {
      const k = `tp-dv-${slug}`;
      if (sessionStorage.getItem(k)) return;
      sessionStorage.setItem(k, "1");
    } catch {}
    supabase.rpc("tech_device_view", { d_slug: slug }).then(() => {});
  }, [slug]);
  return null;
}
