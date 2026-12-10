import type { Device } from "../lib/tech";

/* Ilustrim i pajisjes kur s'ka foto: telefon/laptop i vizatuar me ngjyrat e markes,
   emrin dhe 2 specifika kryesore – pa ikona emoji. */
type D = Pick<Device, "brand" | "model"> & Partial<Pick<Device, "kind" | "display_size" | "chipset" | "main_camera" | "ram_gb">>;

const THEMES: Record<string, [string, string, string]> = {
  // [ngjyra 1 e ekranit, ngjyra 2, ngjyra e kornizes]
  apple: ["#3a4a6b", "#0f1420", "#8d8f94"],
  samsung: ["#3c2f8f", "#120d33", "#6f7480"],
  google: ["#1f6f6a", "#0b2321", "#9aa3a0"],
  xiaomi: ["#b4521c", "#2a1208", "#7d7f84"],
  oneplus: ["#8c1d2b", "#25070c", "#6c6f75"],
  huawei: ["#7a1f3d", "#1f0710", "#7b7e84"],
  dell: ["#1d4f8c", "#08162a", "#71757c"],
  lenovo: ["#8a1f1f", "#220606", "#5f6268"],
  asus: ["#1f3a5c", "#070f1a", "#5d6168"],
  hp: ["#14608f", "#051a27", "#7a7e85"],
  microsoft: ["#225f9a", "#081a2b", "#8a8d93"],
};
const theme = (brand: string) => THEMES[brand.toLowerCase().split(" ")[0]] || ["#1f6b47", "#07180f", "#7c8087"];

function lines(text: string, max = 12) {
  const words = text.split(" ");
  const out: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > max && cur) { out.push(cur); cur = w; }
    else cur = (cur + " " + w).trim();
  }
  if (cur) out.push(cur);
  return out.slice(0, 3);
}

export default function DeviceArt({ d, className = "" }: { d: D; className?: string }) {
  const [c1, c2, frame] = theme(d.brand);
  const model = d.model.toLowerCase().startsWith(d.brand.toLowerCase()) ? d.model.slice(d.brand.length).trim() : d.model;
  const id = `g${(d.brand + d.model).replace(/[^a-z0-9]/gi, "")}`;
  const spec = [d.display_size ? `${d.display_size}″` : null, d.chipset ? d.chipset.split(" ").slice(0, 2).join(" ") : null].filter(Boolean).join(" · ");

  if (d.kind === "laptop") {
    const ml = lines(model, 16);
    return (
      <svg viewBox="0 0 200 150" className={className} role="img" aria-label={`${d.brand} ${model}`}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={c1} /><stop offset="1" stopColor={c2} /></linearGradient>
        </defs>
        <rect x="28" y="18" width="144" height="94" rx="7" fill={frame} />
        <rect x="32" y="22" width="136" height="86" rx="4" fill={`url(#${id})`} />
        <text x="44" y="42" fill="#fff" fillOpacity=".6" fontSize="8" fontWeight="700" letterSpacing="1.2">{d.brand.toUpperCase()}</text>
        {ml.map((l, i) => <text key={i} x="44" y={58 + i * 13} fill="#fff" fontSize="12" fontWeight="800">{l}</text>)}
        {spec && <text x="44" y="98" fill="#fff" fillOpacity=".55" fontSize="7.5" fontWeight="600">{spec}</text>}
        <path d="M14 114h172l-8 12a6 6 0 0 1-5 3H27a6 6 0 0 1-5-3z" fill={frame} />
        <rect x="86" y="114" width="28" height="3" rx="1.5" fill="#000" fillOpacity=".25" />
      </svg>
    );
  }

  const ml = lines(model, 11);
  return (
    <svg viewBox="0 0 150 200" className={className} role="img" aria-label={`${d.brand} ${model}`}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={c1} /><stop offset="1" stopColor={c2} /></linearGradient>
      </defs>
      <rect x="35" y="10" width="80" height="180" rx="16" fill={frame} />
      <rect x="38.5" y="13.5" width="73" height="173" rx="13" fill={`url(#${id})`} />
      <rect x="62" y="20" width="26" height="7" rx="3.5" fill="#000" />
      <text x="47" y="56" fill="#fff" fillOpacity=".6" fontSize="6.5" fontWeight="700" letterSpacing="1">{d.brand.toUpperCase()}</text>
      {ml.map((l, i) => <text key={i} x="47" y={72 + i * 12} fill="#fff" fontSize="10.5" fontWeight="800">{l}</text>)}
      {spec && <text x="47" y="172" fill="#fff" fillOpacity=".55" fontSize="5.6" fontWeight="600">{spec.length > 21 ? spec.slice(0, 20) + "…" : spec}</text>}
    </svg>
  );
}
