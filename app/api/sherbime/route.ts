/* Paneli "Sot" (meny dhe ballina): vlerat + cilat rreshta jane te ndezur (on/off nga dashboard). Cache 1 min. */
import { NextResponse } from "next/server";
import { euro, getServices, updatedLabel } from "../../../lib/services";
import { supabase } from "../../../lib/supabase";

export const revalidate = 60;

/* Celesat on/off: kur mungon celesi, Moti/Nafta/Kufiri jane ON, Rryma OFF */
const SOT_FLAGS = { sot_moti: "on", sot_nafta: "on", sot_kufiri: "on", sot_rryma: "off" } as const;

export async function GET() {
  const [s, { data }] = await Promise.all([getServices(), supabase.from("site_settings").select("key,value").in("key", Object.keys(SOT_FLAGS))]);
  const flags: Record<string, boolean> = {};
  for (const [k, def] of Object.entries(SOT_FLAGS)) {
    const row = ((data as { key: string; value: string | null }[]) || []).find((x) => x.key === k);
    flags[k.replace("sot_", "")] = (row?.value || def) === "on";
  }
  // Nafta mini (ballina): vetem mesataret e sotme (pa histori)
  let fuels = (s.nafta_trends || []).filter((t) => t.key !== "benzinePremium").map((t) => ({ name: t.label, today: t.today }));
  // Kur NaftaSot automatik eshte OFF (ose deshton), perdor cmimet e shkruara me dore nga dashboard-i
  if (!fuels.length) {
    const num = (v?: string) => Number(String(v || "").replace(",", "."));
    fuels = [
      { name: "Dizel", today: num(s.nafta_dizel) },
      { name: "Benzinë", today: num(s.nafta_benzine) },
      { name: "Gaz (LPG)", today: num(s.nafta_gaz) },
    ].filter((f) => f.today > 0);
  }
  // Burimi qe shfaqet poshte kartelave: NaftaSot kur eshte automatik, perndryshe ai qe shkruan admini (p.sh. MINT)
  const src = s.nafta_source
    ? { name: "NaftaSot", link: "https://naftasot.com/?utm_source=tempulli&utm_medium=referral&utm_campaign=averages_feed", note: "Mesataret e sotme në Kosovë", updated: "" }
    : { name: s.nafta_src_name || "MINT", link: s.nafta_src_link || "", note: s.nafta_note || "Çmimet e sotme në Kosovë", updated: updatedLabel(s.nafta_updated) };
  return NextResponse.json({ rryma: (s.rryma_status || "").slice(0, 22), nafta: euro(s.nafta_dizel), show: flags, fuels, source: s.nafta_source || "", src });
}
