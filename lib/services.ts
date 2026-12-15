/* "Shërbime sot": Rryma sot dhe Nafta sot – i përditëson admini (site_settings), lexohen në faqe dhe në meny. */
import { supabase } from "./supabase";
import { getNaftaSot, type NaftaTrend } from "./naftasot";

export type ServicesData = {
  rryma_status: string; // p.sh. "Pa ndërprerje" ose "Ka ndërprerje në 5 zona"
  rryma_text: string; // orari / zonat, nje rresht per zone
  rryma_link: string; // burimi zyrtar (KEDS)
  rryma_updated: string;
  nafta_dizel: string;
  nafta_benzine: string;
  nafta_gaz: string;
  nafta_note: string;
  nafta_updated: string;
  nafta_src_name: string; // burimi i cmimeve manuale, p.sh. "MINT"
  nafta_src_link: string;
  /* kur NaftaSot automatik eshte i ndezur */
  nafta_source?: string;
  nafta_dizel_premium?: string;
  nafta_benzine_premium?: string;
  nafta_updated_text?: string;
  nafta_trends?: NaftaTrend[];
};
export const SERVICE_KEYS = ["rryma_status", "rryma_text", "rryma_link", "rryma_updated", "nafta_dizel", "nafta_benzine", "nafta_gaz", "nafta_note", "nafta_src_name", "nafta_src_link", "nafta_updated"] as const;
export const EMPTY_SERVICES: ServicesData = Object.fromEntries(SERVICE_KEYS.map((k) => [k, ""])) as unknown as ServicesData;

export async function getServices(): Promise<ServicesData> {
  const { data } = await supabase.from("site_settings").select("key,value").in("key", [...SERVICE_KEYS]);
  const out = { ...EMPTY_SERVICES };
  for (const r of (data as { key: string; value: string | null }[]) || []) (out as unknown as Record<string, string>)[r.key] = r.value || "";
  // NaftaSot automatik (on/off nga dashboard). Nese leximi deshton, mbeten cmimet manuale.
  const { data: auto } = await supabase.from("site_settings").select("value").eq("key", "nafta_auto").maybeSingle();
  if ((auto as { value?: string } | null)?.value === "on") {
    const ns = await getNaftaSot();
    if (ns) {
      out.nafta_dizel = ns.dizel;
      out.nafta_benzine = ns.benzine;
      out.nafta_gaz = ns.gaz;
      out.nafta_dizel_premium = ns.dizelPremium;
      out.nafta_benzine_premium = ns.benzinePremium;
      out.nafta_note = "Çmimet mesatare në Kosovë";
      out.nafta_source = "NaftaSot";
      out.nafta_updated = "";
      out.nafta_updated_text = ns.updated;
      out.nafta_trends = ns.trends;
    }
  }
  return out;
}

/* "1.56" -> "1,56 €" */
export const euro = (v: string) => (v && !Number.isNaN(Number(v.replace(",", "."))) ? `${Number(v.replace(",", ".")).toFixed(2).replace(".", ",")} €` : "");
export const updatedLabel = (iso: string) =>
  iso ? new Date(iso).toLocaleString("sq-AL", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Europe/Belgrade" }) : "";
