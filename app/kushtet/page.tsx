import type { Metadata } from "next";
import LegalPage from "../../components/LegalPage";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Kushtet e përdorimit",
  description: "Rregullat për përdorimin e Tempullit: përmbajtja, të drejtat e autorit, komentet, shpalljet dhe reklamat.",
  alternates: { canonical: "/kushtet" },
};

const TEXT = `## Pranimi i kushteve
Duke përdorur tempulli.info pranoni këto kushte. Nëse nuk pajtoheni, ju lutemi mos e përdorni portalin.

## Përmbajtja dhe të drejtat e autorit
- Tekstet, fotot, videot dhe grafikat e Tempullit mbrohen nga të drejtat e autorit.
- Mund të ndani linkun e lajmeve lirisht. Rimarrja e tekstit të plotë ose e fotove pa leje me shkrim nuk lejohet.
- Citimi i shkurtër lejohet vetëm me burim të qartë dhe link te lajmi origjinal.

## Saktësia e informacionit
Punojmë që lajmet të jenë të sakta dhe të verifikuara, dhe gabimet i korrigjojmë sipas Politikës editoriale. Informacioni ka karakter informues dhe nuk është këshillë ligjore, mjekësore ose financiare.

## Punë dhe Shit–Bli
- Përgjegjës për shpalljen janë personat që e postojnë. Tempulli i miraton para publikimit, por nuk garanton për produktet, çmimet apo ofertat.
- Ndalohen shpalljet e rreme, mashtruese, fyese ose të paligjshme. I fshijmë pa paralajmërim.
- Kujdes me pagesat paraprake dhe kontrolloni gjithmonë palën tjetër.

## Sondazhet
Sondazhet tregojnë mendimin e lexuesve që votojnë dhe nuk janë studime shkencore të opinionit publik.

## Reklamat
Reklamat dhe artikujt e sponsorizuar shënohen qartë. Tempulli nuk mban përgjegjësi për përmbajtjen e faqeve të reklamuesve.

## Linqet e jashtme
Portali përmban linqe drejt faqeve të tjera, për të cilat nuk jemi përgjegjës.

## Ndryshimet
Kushtet mund t'i përditësojmë; data më lart tregon versionin e fundit.`;

export default function TermsPage() {
  return (
    <LegalPage
      kicker="Rregullat"
      title="Kushtet e përdorimit"
      intro="Rregullat për përdorimin e Tempullit, përmbajtjes dhe shërbimeve të tij."
      text={TEXT}
      updated="6 dhjetor 2026"
    />
  );
}
