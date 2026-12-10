/* Pamja: "light" | "dark" | "system". "system" ndjek telefonin/kompjuterin. */
export type ModePref = "light" | "dark" | "system";
export const MODE_EVENT = "tp-mode-change";

export function getPref(): ModePref {
  try {
    const v = localStorage.getItem("tempulli-mode");
    return v === "light" || v === "system" ? v : "dark";
  } catch {
    return "dark";
  }
}

export const resolve = (p: ModePref): "light" | "dark" =>
  p === "system" ? (typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark") : p;

export function applyPref(p: ModePref) {
  const m = resolve(p);
  document.documentElement.dataset.mode = m;
  document.documentElement.dataset.theme = m;
  try {
    localStorage.setItem("tempulli-mode", p);
    localStorage.setItem("tempulli-theme", m);
  } catch {}
  window.dispatchEvent(new CustomEvent(MODE_EVENT, { detail: p }));
}

/* A eshte e lejuar pamja e bardhe? E kontrollon admini: Admin -> Pamja (site_settings.theme_switch = "on"/"off") */
export const THEME_ENABLED_EVENT = "tp-theme-enabled";
let cached: boolean | null = null;
export async function themeEnabled(): Promise<boolean> {
  if (cached !== null) return cached;
  const { supabase } = await import("./supabase");
  const { data } = await supabase.from("site_settings").select("value").eq("key", "theme_switch").maybeSingle();
  cached = (data as { value: string | null } | null)?.value !== "off"; // si parazgjedhje: ON
  return cached;
}
