/* Funksionet qe admini i ndez/fik (site_settings): "jobs" = Punë, "market" = Shit–Bli.
   Si parazgjedhje jane ON. */
import { supabase } from "./supabase";

async function enabled(key: "jobs" | "market"): Promise<boolean> {
  const { data } = await supabase.from("site_settings").select("value").eq("key", key).maybeSingle();
  return (data as { value: string | null } | null)?.value !== "off";
}
export const jobsEnabled = () => enabled("jobs");
export const marketEnabled = () => enabled("market");
