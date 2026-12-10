/* Kontrolli para publikimit, si te redaksite e medha: gjen gabimet me te shpeshta
   para se lajmi te dale live. Kthen listen e problemeve ne shqip; lista bosh = ne rregull. */

export type ArticleDraft = {
  title: string;
  lead?: string | null;
  content?: string | null;
  hasImage: boolean;
  category?: string | null;
};

const SOURCE_PREFIX = /^\s*\(\s*[A-ZÇËa-zçë][^()]{1,40}\)\s*[–—-]/; // "( Dukagjini ) –"
const LEFTOVERS = [
  { re: /appeared first on|u publikua fillimisht/i, msg: "Teksti ka mbetje nga RSS-i (\"appeared first on\")." },
  { re: /(^|\s)\/?www\.[a-z0-9-]+\.[a-z]{2,}/i, msg: "Teksti ka një adresë interneti të mbetur (p.sh. \"/www.euronews.rs\")." },
  { re: /lexo më shumë|read more|kliko këtu/i, msg: "Teksti ka \"Lexo më shumë\" ose \"Kliko këtu\" nga faqja tjetër." },
];

const SPORT_WORDS = /\b(ndeshj|gol|futboll|basketboll|kampionat|champions|uefa|fifa|euro 20|trajner|lojtar|xhaka|real madrid|barcelona|inter)\w*/i;

export function checkArticle(d: ArticleDraft): string[] {
  const out: string[] = [];
  const title = d.title.trim();
  const body = `${d.lead || ""}\n${d.content || ""}`;

  if (title && /^[a-zçë]/.test(title)) out.push(`Titulli fillon me shkronjë të vogël ("${title.slice(0, 12)}…"). Mos ka humbur shkronja e parë?`);
  if (title.length > 110) out.push(`Titulli është shumë i gjatë (${title.length} shkronja). Google e pret pas ~60–70.`);
  if (title.length > 0 && title.length < 20) out.push("Titulli është shumë i shkurtër.");
  if (/\s{2,}/.test(title) || title !== d.title) out.push("Titulli ka hapësira të tepërta.");
  if (/[!?.]{2,}$/.test(title)) out.push("Titulli mbaron me shumë shenja pikësimi.");
  if (title && title === title.toUpperCase() && /[A-Z]{6,}/.test(title)) out.push("Titulli është i gjithi me shkronja të mëdha.");

  if (SOURCE_PREFIX.test(d.lead || "") || SOURCE_PREFIX.test(d.content || "")) {
    out.push("Teksti fillon me emrin e një portali tjetër, p.sh. \"( Dukagjini ) –\". Hiqe dhe shkruaje me fjalët e tua.");
  }
  for (const l of LEFTOVERS) if (l.re.test(body)) out.push(l.msg);

  if (!(d.lead || "").trim()) out.push("Mungon hyrja (lead). Del në ballinë dhe në Google.");
  if ((d.content || "").trim().split(/\s+/).length < 80) out.push("Lajmi ka më pak se 80 fjalë. Google dhe AdSense preferojnë lajme më të plota.");
  if (!d.hasImage) out.push("Lajmi s'ka foto. Në ballinë del pa foto.");

  if (d.category === "Kosova" && SPORT_WORDS.test(title)) out.push("Titulli duket lajm sporti, por rubrika është Kosova. A duhet Sport?");

  return out;
}

/** true = vazhdo me publikimin. Pyet vetem kur ka probleme. */
export function confirmArticle(d: ArticleDraft): boolean {
  const issues = checkArticle(d);
  if (!issues.length) return true;
  return window.confirm(
    "Kontrolli para publikimit gjeti:\n\n• " + issues.join("\n• ") + "\n\nOK = publiko prapë · Cancel = kthehu dhe rregulloje"
  );
}
