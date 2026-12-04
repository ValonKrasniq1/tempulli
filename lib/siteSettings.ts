import { supabase } from "./supabase";

/* Te dhenat e "Rreth nesh" qe ploteson admini (tabela site_settings). */

export type SiteSettings = {
  about: string;
  founded: string;
  city: string;
  address: string;
  email: string;
  phone: string;
  editor_in_chief: string;
  team: string; // nje rresht per person: "Emri Mbiemri – Roli"
  business_number: string;
  editorial_policy: string;
};

export const EMPTY_SETTINGS: SiteSettings = {
  about: "",
  founded: "",
  city: "",
  address: "",
  email: "",
  phone: "",
  editor_in_chief: "",
  team: "",
  business_number: "",
  editorial_policy: "",
};

export async function getSiteSettings(): Promise<SiteSettings> {
  const { data } = await supabase.from("site_settings").select("key,value");
  const out = { ...EMPTY_SETTINGS };
  for (const row of (data as { key: string; value: string | null }[]) || []) {
    if (row.key in out) (out as Record<string, string>)[row.key] = row.value || "";
  }
  return out;
}

export function teamMembers(team: string) {
  return team
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [name, ...role] = l.split(/\s+[–-]\s+/);
      return { name: name.trim(), role: role.join(" – ").trim() };
    });
}

/* Politika editoriale bazë. Admini mund ta ndryshojë komplet nga paneli.
   Formati: "## Titull" per nentituj, rreshta bosh ndajne paragrafet, "- " per lista. */
export const DEFAULT_EDITORIAL_POLICY = `Tempulli është portal informativ në gjuhën shqipe. Qëllimi ynë është t’u japim lexuesve informacion të saktë, të shpejtë dhe të paanshëm për Kosovën, Luginën e Preshevës, Shqipërinë, diasporën dhe botën.

## Saktësia dhe verifikimi
- Para publikimit, faktet kontrollohen nga së paku një burim i besueshëm; për lajmet e ndjeshme kërkojmë më shumë se një burim.
- Kur lajmi bazohet në një medium tjetër, agjenci ose institucion, e përmendim burimin.
- Dallojmë qartë lajmin nga opinioni dhe analiza.

## Korrigjimet
- Kur bëjmë gabim, e korrigjojmë sa më shpejt dhe në mënyrë transparente.
- Gabimet thelbësore shënohen në fund të artikullit me shënimin “Korrigjim” dhe datën.
- Korrigjimet mund të na i dërgoni në adresën e emailit në faqen “Rreth nesh”.

## E drejta e përgjigjes
Çdo person ose institucion që përmendet në një lajm ka të drejtë të kërkojë përgjigje ose sqarim. Kërkesat e arsyeshme i publikojmë pa vonesë.

## Pavarësia
Vendimet editoriale merren nga redaksia, pa ndikimin e reklamuesve, sponsorëve apo palëve politike.

## Reklamat dhe përmbajtja e sponsorizuar
- Reklamat shënohen qartë me fjalën “Reklamë”.
- Përmbajtja e paguar shënohet si “Sponsorizuar” dhe nuk paraqitet si lajm i redaksisë.

## Fotografitë dhe të drejtat e autorit
Përdorim fotografi tona, të agjencive, të institucioneve ose me leje, dhe e respektojmë të drejtën e autorit.

## Privatësia dhe të miturit
Respektojmë privatësinë e qytetarëve. Nuk publikojmë identitetin e të miturve ose të viktimave të dhunës pa arsye të fortë publike.

## Përdorimi i teknologjisë
Mund të përdorim mjete digjitale (përfshirë inteligjencën artificiale) për përkthim, përmbledhje apo ndihmë teknike, por çdo lajm kontrollohet dhe miratohet nga redaksia para publikimit.`;
