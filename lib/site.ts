/* Te dhenat baze te portalit per SEO / GEO. */

export const SITE_URL = "https://www.tempulli.info";
export const SITE_NAME = "Tempulli";
export const SITE_TITLE = "Tempulli.info – Lajme nga Kosova, Lugina e Preshevës dhe bota";
/* Emrat e tjere te markes: e ndihmojne Google-in ta dalloje Tempulli.info nga entitete te tjera me emrin "Tempulli" */
export const SITE_ALT_NAMES = ["Tempulli.info", "Portali Tempulli", "Tempulli News", "TEMPULLI"];
export const SITE_DESCRIPTION =
  "Tempulli është portal lajmesh në gjuhën shqipe: lajme të fundit nga Kosova, Lugina e Preshevës, Shqipëria dhe bota, sport, teknologji, shëndet dhe magazinë.";
export const SITE_LOGO = `${SITE_URL}/logo-512.png`;
export const SITE_OG_IMAGE = `${SITE_URL}/og-default.png`;

export function absoluteUrl(path: string) {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

/** Teksti i paster (pa HTML, pa hapesira te teperta) per pershkrime. */
export function plainText(value: string | null | undefined, max = 160) {
  const text = (value || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ") > max * 0.6 ? cut.lastIndexOf(" ") : cut.length)}…`;
}

/** JSON-LD i sigurt per <script>. */
export function jsonLd(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}

export function xmlEscape(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** Faqet kryesore te portalit (per sitemap, llms.txt, schema). */
export const SECTIONS = [
  { name: "Kosova", path: "/kosove" },
  { name: "Lugina e Preshevës", path: "/lugina" },
  { name: "Diaspora", path: "/diaspora" },
  { name: "Kufiri sot", path: "/kufiri" },
  { name: "Kalkulatori i rrugës", path: "/rruga" },
  { name: "Kalkulatori i pagës", path: "/paga" },
  { name: "Shqipëria", path: "/shqiperia" },
  { name: "Rajoni", path: "/rajoni" },
  { name: "Bota", path: "/bota" },
  { name: "Ekonomi", path: "/ekonomi" },
  { name: "Tempulli Sport", path: "/sport" },
  { name: "Tempulli Tech", path: "/teknologji" },
  { name: "Autosallonet", path: "/autosallone" },
  { name: "Eventet në Kosovë", path: "/evente" },
  { name: "Shëndeti", path: "/shendeti" },
  { name: "Magazina", path: "/magazina" },
  { name: "Kulturë", path: "/kulture" },
  { name: "Kuriozitete", path: "/kuriozitete" },
  { name: "Të gjitha lajmet", path: "/lajmet" },
  { name: "Video", path: "/video" },
  { name: "Punë", path: "/pune" },
  { name: "Shit–Bli", path: "/shit-bli" },
  { name: "Reklamo", path: "/reklamo" },
  { name: "Rreth nesh", path: "/rreth-nesh" },
  { name: "Aplikacioni", path: "/app" },
  { name: "Politika editoriale", path: "/politika-editoriale" },
  { name: "Privatësia", path: "/privatesia" },
  { name: "Kushtet e përdorimit", path: "/kushtet" },
]

/* Rrjetet dhe kanalet e Tempullit. Ploteso linqet – butonat shfaqen vetem kur ka link. */
export const SOCIAL: { key: string; name: string; url: string }[] = [
  { key: "whatsapp", name: "WhatsApp", url: "" }, // p.sh. https://whatsapp.com/channel/....
  { key: "telegram", name: "Telegram", url: "" }, // p.sh. https://t.me/tempulli
  { key: "instagram", name: "Instagram", url: "https://www.instagram.com/tempulli.info/" },
  { key: "facebook", name: "Facebook", url: "https://www.facebook.com/Tempulli.official" },
  { key: "tiktok", name: "TikTok", url: "https://www.tiktok.com/@tempulli.official" },
];
/* Llogarite e tjera zyrtare (per sameAs ne schema) */
export const SOCIAL_EXTRA = ["https://www.instagram.com/tempullitech/", "https://www.instagram.com/tempullivideo/", "https://www.instagram.com/tempullilugina/"];
