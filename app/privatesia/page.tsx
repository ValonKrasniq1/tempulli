import type { Metadata } from "next";
import LegalPage from "../../components/LegalPage";
import { getSiteSettings } from "../../lib/siteSettings";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Politika e privatësisë dhe cookies",
  description: "Si i mbledh, i përdor dhe i mbron Tempulli të dhënat e lexuesve, cookies, reklamat e Google dhe të drejtat tuaja.",
  alternates: { canonical: "/privatesia" },
};

export default async function PrivacyPage() {
  const s = await getSiteSettings();
  const email = s.email?.trim() || "redaksia@tempulli.info";
  const text = `## Kush jemi
Tempulli (tempulli.info) është portal lajmesh në gjuhën shqipe. Për çdo pyetje rreth privatësisë na shkruani në ${email}.

## Çfarë të dhënash mbledhim
- **Statistika leximi:** cilat faqe hapen, kur, nga cila pajisje dhe shfletues, dhe nga erdhët (p.sh. Google, Facebook). Për këtë përdorim një identifikues të rastësishëm të ruajtur në shfletuesin tuaj – jo emrin tuaj.
- **Vendndodhja e përafërt:** qyteti dhe shteti, të nxjerra nga adresa IP, që t'ju tregojmë motin e qytetit tuaj dhe statistika të përgjithshme. Adresën IP nuk e ruajmë.
- **Sondazhet:** përgjigjja juaj, qyteti, lloji i pajisjes dhe një "gjurmë" e koduar e rrjetit, që nuk mund të kthehet në IP. Kjo shërben vetëm për të parandaluar votimin e shumëfishtë.
- **Njoftimet push:** nëse i aktivizoni, ruajmë adresën teknike të njoftimeve të shfletuesit tuaj. Mund t'i çaktivizoni kurdo.
- **Llogaria (Punë / Shit–Bli):** emaili ose numri i telefonit me të cilin kyçeni dhe shpalljet që postoni. Kontakti në shpallje bëhet publik vetëm pasi ta miratojmë shpalljen.
- **Kur na shkruani:** emri, emaili dhe mesazhi juaj, vetëm për t'ju përgjigjur.

## Cookies dhe ruajtja në shfletues
Përdorim cookies dhe ruajtjen lokale të shfletuesit për: pamjen e zgjedhur (e errët / e bardhë), qytetin e motit, lajmet e ruajtura, sondazhet ku keni votuar, statistikat e leximit dhe reklamat. Cookies mund t'i fshini ose bllokoni nga cilësimet e shfletuesit; disa funksione atëherë mund të mos punojnë.

## Google Analytics
Përdorim Google Analytics për të kuptuar si lexohet portali. Google mund të përdorë cookies dhe të përpunojë të dhëna sipas politikës së vet: policies.google.com/privacy. Mund ta refuzoni me shtojcën zyrtare: tools.google.com/dlpage/gaoptout.

## Reklamat (Google AdSense)
- Furnitorë të palëve të treta, përfshirë Google, përdorin cookies për të shfaqur reklama bazuar në vizitat tuaja të mëparshme në këtë faqe ose në faqe të tjera.
- Përdorimi i cookies së reklamave nga Google i mundëson Google-it dhe partnerëve të tij t'ju shfaqin reklama bazuar në vizitat tuaja në këtë dhe/ose në faqe të tjera në internet.
- Reklamat e personalizuara mund t'i çaktivizoni te Cilësimet e reklamave të Google: adssettings.google.com. Më shumë: policies.google.com/technologies/partner-sites.
- Lexuesit nga Bashkimi Evropian, Zona Ekonomike Evropiane, Britania dhe Zvicra shohin një mesazh për pëlqimin (consent) para se të përdoren cookies për reklama të personalizuara.

## Reklamat direkte dhe artikujt e sponsorizuar
Banerët e bizneseve vendore i shfaqim vetë. Numërojmë shfaqjet dhe klikimet në mënyrë anonime, që t'u raportojmë reklamuesve – pa ua dhënë atyre të dhënat tuaja. Artikujt me pagesë shënohen qartë "Sponsorizuar".

## Me kë i ndajmë të dhënat
Nuk i shesim të dhënat tuaja. Përdorim shërbime teknike që i përpunojnë për ne: Supabase (databaza), Vercel (hostimi), Google (Analytics dhe AdSense) dhe Open-Meteo (moti). Të dhënat mund t'i japim autoriteteve vetëm kur e kërkon ligji.

## Sa kohë i ruajmë
Statistikat dhe regjistrat teknikë i ruajmë për aq kohë sa duhen për analizë dhe siguri. Llogarinë dhe shpalljet tuaja i fshijmë kur na e kërkoni.

## Të drejtat tuaja
Keni të drejtë të kërkoni qasje në të dhënat tuaja, korrigjimin ose fshirjen e tyre, të kundërshtoni përpunimin dhe të tërhiqni pëlqimin kurdo. Na shkruani në ${email}. Keni të drejtë edhe të ankoheni te autoriteti për mbrojtjen e të dhënave personale në vendin tuaj.

## Fëmijët
Tempulli nuk u drejtohet fëmijëve nën 16 vjeç dhe nuk mbledh me vetëdije të dhëna për ta.

## Ndryshimet
Kur e ndryshojmë këtë politikë, e përditësojmë datën më lart.`;

  return (
    <LegalPage
      kicker="Privatësia"
      title="Politika e privatësisë dhe cookies"
      intro="Çfarë të dhënash mbledhim, pse, me kë i ndajmë dhe si mund t'i kontrolloni."
      text={text}
      updated="6 dhjetor 2026"
    />
  );
}
