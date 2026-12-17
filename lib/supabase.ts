import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  // fetch lexohet ne momentin e kerkeses (jo kur krijohet klienti), qe dashboard-i ta njohe cdo ndryshim
  // dhe ta rifreskoje portalin menjehere (components/admin/AdminAutoRefresh)
  { global: { fetch: (...args: Parameters<typeof fetch>) => fetch(...args) } }
);