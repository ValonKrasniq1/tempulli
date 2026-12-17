"use client";
/* Cdo ndryshim ne dashboard (ruaj, publiko, ndrysho, fshij – ne cdo faqe te adminit) rifreskon vete
   portalin, qe ndryshimi te dale menjehere: ballina, Tech, Sport, rubrikat, lajmi. */
import { useEffect } from "react";
import { supabase } from "../../lib/supabase";

const SB = process.env.NEXT_PUBLIC_SUPABASE_URL || "";

export default function AdminAutoRefresh() {
  useEffect(() => {
    if (!SB || typeof window === "undefined") return;
    const orig = window.fetch;
    let timer: number | null = null;

    const refresh = () => {
      if (timer) window.clearTimeout(timer);
      // pret pak qe disa ndryshime te njepasnjeshme te behen nje rifreskim
      timer = window.setTimeout(() => {
        void supabase.auth.getSession().then(({ data }) => {
          const token = data.session?.access_token;
          if (!token) return;
          orig("/api/revalidate", { method: "POST", headers: { Authorization: `Bearer ${token}` } }).catch(() => {});
        });
      }, 800);
    };

    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const res = await orig(input, init);
      try {
        const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
        const method = (init?.method || (input instanceof Request ? input.method : "GET")).toUpperCase();
        // vetem ndryshimet ne tabela (jo leximet, jo RPC-te e statistikave, jo ngarkimi i fotove)
        if (res.ok && url.startsWith(SB + "/rest/v1/") && !url.includes("/rest/v1/rpc/") && ["POST", "PATCH", "PUT", "DELETE"].includes(method)) {
          refresh();
        }
      } catch {}
      return res;
    };
    return () => {
      window.fetch = orig;
      if (timer) window.clearTimeout(timer);
    };
  }, []);
  return null;
}
