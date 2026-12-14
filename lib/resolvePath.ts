/* Adresat qe s'jane lajm: adresat e vjetra (WordPress, linqe ne Facebook), gabimet e shtypit, shkronjat e medha.
   Ridrejton (301) kur gjen faqen e duhur; perndryshe kthehet dhe faqja jep 404. */
import { notFound, permanentRedirect } from "next/navigation";
import { findArticleSlug } from "./findArticle";

const SECTIONS = ["moti", "shengen", "rryma", "nafta", "shqiperia", "rajoni", "bota", "ekonomi", "shendeti", "magazina", "kulture", "kuriozitete", "teknologji", "autosallone", "diaspora", "evente", "kosove", "kufiri", "lajmet", "lugina", "paga", "pune", "reklamo", "rreth-nesh", "rruga", "search", "shit-bli", "shpallje", "sport", "te-ruajturat", "video", "category", "article", "politika-editoriale", "privatesia", "kushtet", "llogaria", "discover"];

function dist(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function nearSection(s: string) {
  const w = s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (w.length < 4) return null;
  let best: string | null = null;
  let bestD = 99;
  for (const sec of SECTIONS) {
    const d = dist(w, sec);
    if (d < bestD) { bestD = d; best = sec; }
  }
  const max = w.length >= 8 ? 2 : 1;
  return best && bestD > 0 && bestD <= max ? best : null;
}

export const JUNK = /^(wp-|xmlrpc|\.env|\.git|cgi-bin|phpmyadmin|admin\.php|vendor)/i;


export async function resolveUnknownPath(path: string[]) {
  const segs = path.map((p) => { try { return decodeURIComponent(p); } catch { return p; } }).filter(Boolean);
  if (!segs.length) notFound();
  const first = segs[0].toLowerCase();

  // Skanime automatike: 404 direkt, pa kerkim ne baze
  if (JUNK.test(first) || segs.some((s) => /\.(php|env|asp|aspx|sql|zip|bak)$/i.test(s))) notFound();

  // Shkronja te medha (p.sh. /Kufiri) → adresa me te vogla
  const joined = "/" + segs.join("/");
  if (/[A-Z]/.test(joined) && joined.toLowerCase() !== joined) permanentRedirect(encodeURI(joined.toLowerCase()));

  // Adresa te njohura nga faqja e vjeter
  if (first === "feed" || first === "rss" || first === "rss.xml") permanentRedirect("/rss.xml");
  if ((first === "tag" || first === "etiketa" || first === "tags") && segs[1]) permanentRedirect(`/search?q=${encodeURIComponent(segs[1].replace(/-/g, " "))}`);
  if (["lajme", "news", "lajmet-e-fundit", "te-fundit"].includes(first) && segs.length === 1) permanentRedirect("/lajmet");
  if (["kontakt", "contact", "rreth", "about"].includes(first) && segs.length === 1) permanentRedirect("/rreth-nesh");
  if (["tech", "teknologjia", "tempulli-tech"].includes(first) && segs.length === 1) permanentRedirect("/teknologji");

  // Gabim shtypi ne emrin e faqes (/teknologij → /teknologji), pjesa tjeter e adreses ruhet
  const near = nearSection(first);
  if (near) permanentRedirect("/" + [near, ...segs.slice(1)].map(encodeURIComponent).join("/"));

  // Lajm me adrese te vjeter: merret pjesa e fundit qe nuk eshte numer/date
  const candidate = [...segs].reverse().find((s) => !/^\d+$/.test(s) && s.length >= 12);
  if (candidate) {
    const found = await findArticleSlug(candidate);
    if (found) permanentRedirect(`/${found}`);
  }

  }
