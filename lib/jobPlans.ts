/* Planet e çmimeve për shpalljet e punës – i shkruan admini (Dashboard → Planet e Punës).
   Ruhen në site_settings: job_plans_on ("on"/"off"), job_plans (JSON), job_plans_contact (JSON). */
export type JobPlan = { name: string; price: string; period: "copë" | "muaj"; features: string[]; highlight?: boolean };
export type JobPlansContact = { phone: string; email: string; note: string };

export const DEFAULT_PLANS: JobPlan[] = [
  { name: "Standard", price: "19", period: "copë", features: ["Shpallje 30 ditë", "Logo e kompanisë", "Kontakt direkt"] },
  { name: "Premium", price: "49", period: "copë", features: ["Në krye te PREMIUM", "Kornizë e theksuar", "Postim në Instagram"], highlight: true },
  { name: "Standard pa limit", price: "39", period: "muaj", features: ["Shpallje pa limit", "Logo e kompanisë"] },
  { name: "Premium pa limit", price: "99", period: "muaj", features: ["Shpallje pa limit", "Të gjitha Premium"] },
];
export const DEFAULT_CONTACT: JobPlansContact = { phone: "", email: "", note: "Na shkruaj dhe të përgjigjemi brenda ditës." };

export function parsePlans(v: string | null | undefined): JobPlan[] {
  try {
    const a = JSON.parse(v || "");
    if (Array.isArray(a)) return a.filter((p) => p && typeof p.name === "string").map((p) => ({ name: p.name, price: String(p.price ?? ""), period: p.period === "muaj" ? "muaj" : "copë", features: Array.isArray(p.features) ? p.features.map(String).filter(Boolean) : [], highlight: !!p.highlight }));
  } catch {}
  return DEFAULT_PLANS;
}
export function parseContact(v: string | null | undefined): JobPlansContact {
  try {
    const o = JSON.parse(v || "");
    if (o && typeof o === "object") return { phone: String(o.phone || ""), email: String(o.email || ""), note: String(o.note || "") };
  } catch {}
  return DEFAULT_CONTACT;
}
/* Linku i kontaktit për planin: WhatsApp (nëse ka numër) ose email */
export function planContactHref(c: JobPlansContact, plan: JobPlan) {
  const text = `Përshëndetje Tempulli, dua të publikoj ofertë pune me planin „${plan.name}“ (${plan.price} €${plan.period === "muaj" ? "/muaj" : ""}).`;
  const digits = c.phone.replace(/[^\d]/g, "");
  if (digits) return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
  if (c.email) return `mailto:${c.email}?subject=${encodeURIComponent(`Plani ${plan.name} – Punë në Tempulli`)}&body=${encodeURIComponent(text)}`;
  return "/rreth-nesh#kontakt";
}
