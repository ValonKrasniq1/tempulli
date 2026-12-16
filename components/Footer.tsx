import SocialIcon from "./SocialIcon";
import Link from "next/link";
import TempulliLogo from "./TempulliLogo";
import { SOCIAL } from "../lib/site";

/* Footeri i perbashket per te gjitha faqet publike.
   Gjithmone i erret (edhe ne modin e bardhe) – ngjyrat kontrollohen nga klasat .tp-footer ne globals.css. */

export const FOOTER_LINKS = [
  { href: "/rreth-nesh", label: "Rreth nesh" },
  { href: "/rreth-nesh#kontakt", label: "Kontakti" },
  { href: "/politika-editoriale", label: "Politika editoriale" },
  { href: "/reklamo", label: "Reklamo" },
  { href: "/app", label: "Shkarko aplikacionin" },
];

type Col = { title: string; links: { href: string; label: string; external?: boolean }[] };

const TEMPULLI_COL: Col = {
  title: "Tempulli",
  links: [
    { href: "/rreth-nesh", label: "Rreth nesh" },
    { href: "/rreth-nesh#kontakt", label: "Kontakti & redaksitë" },
    { href: "/reklamo", label: "Reklamo te Tempulli" },
    { href: "/app", label: "Aplikacioni" },
    { href: "/politika-editoriale", label: "Politika editoriale" },
    { href: "/privatesia", label: "Privatësia dhe cookies" },
    { href: "/kushtet", label: "Kushtet e përdorimit" },
  ],
};

/* Ballina: 5 kolona te balancuara – lajmet, rubrikat, sherbimet e dites, shpalljet, Tempulli */
const COLUMNS: Col[] = [
  {
    title: "Lajme",
    links: [
      { href: "/lajmet", label: "Të gjitha lajmet" },
      { href: "/kosove", label: "Kosova" },
      { href: "/lugina", label: "Lugina e Preshevës" },
      { href: "/diaspora", label: "Diaspora" },
      { href: "/rajoni", label: "Rajoni" },
      { href: "/bota", label: "Bota" },
      { href: "/ekonomi", label: "Ekonomi" },
    ],
  },
  {
    title: "Rubrika",
    links: [
      { href: "/sport", label: "Tempulli Sport" },
      { href: "/teknologji", label: "Tempulli Tech" },
      { href: "/programet", label: "Programet" },
      { href: "/video", label: "Video" },
      { href: "/shendeti", label: "Shëndeti" },
      { href: "/magazina", label: "Magazina" },
      { href: "/kuriozitete", label: "Kuriozitete" },
    ],
  },
  {
    title: "Shërbime sot",
    links: [
      { href: "/kufiri", label: "Kufiri sot" },
      { href: "/nafta", label: "Nafta sot" },
      { href: "/rryma", label: "Rryma sot" },
      { href: "/moti", label: "Moti" },
      { href: "/paga", label: "Paga neto" },
      { href: "/rruga", label: "Sa kushton rruga" },
    ],
  },
  {
    title: "Shpallje",
    links: [
      { href: "/pune", label: "Punë" },
      { href: "/shit-bli", label: "Shit–Bli" },
      { href: "/autosallone", label: "Autosallonet" },
      { href: "/evente", label: "Eventet" },
      { href: "/teknologji/shop", label: "Tech Shop" },
      { href: "/te-ruajturat", label: "Lajmet e ruajtura" },
    ],
  },
  TEMPULLI_COL,
];

const TECH_COLUMNS: Col[] = [
  {
    title: "Tempulli Tech",
    links: [
      { href: "/teknologji", label: "Lajme tech" },
      { href: "/teknologji/telefona", label: "Telefonat" },
      { href: "/teknologji/krahaso", label: "Krahaso telefonat" },
      { href: "/teknologji/kompjutera", label: "Kompjutera & laptopë" },
      { href: "/teknologji/kompjutera#pc-builder", label: "Ndërto PC-në" },
      { href: "/teknologji/tema/ai", label: "AI" },
      { href: "/teknologji/tema/lojera", label: "Lojëra" },
    ],
  },
  {
    title: "Bli & rregullo",
    links: [
      { href: "/teknologji/shop", label: "Tech Shop" },
      { href: "/teknologji/partneret", label: "Servise & dyqane" },
      { href: "/teknologji/partneret/regjistrohu", label: "Bëhu partner" },
      { href: "/reklamo", label: "Reklamo te Tempulli Tech" },
    ],
  },
  {
    title: "Tempulli.info",
    links: [
      { href: "/", label: "← Lajmet e Tempullit" },
      { href: "/kufiri", label: "Kufiri sot" },
      { href: "/shit-bli", label: "Shit–Bli" },
      { href: "/pune", label: "Punë" },
      { href: "/paga", label: "Paga neto" },
    ],
  },
  TEMPULLI_COL,
];

const SPORT_COLUMNS: Col[] = [
  {
    title: "Tempulli Sport",
    links: [
      { href: "/sport", label: "Lajme sportive" },
      { href: "/sport#rezultatet", label: "Rezultatet & tabelat" },
      { href: "/sport/tema/futboll", label: "Futboll" },
      { href: "/sport/tema/kombetarja", label: "Kombëtarja" },
      { href: "/sport/tema/superliga", label: "Superliga e Kosovës" },
      { href: "/sport/tema/champions-league", label: "Champions League" },
    ],
  },
  {
    title: "Më shumë sport",
    links: [
      { href: "/sport/tema/shqiptaret-ne-bote", label: "Shqiptarët në botë" },
      { href: "/sport/tema/basketboll", label: "Basketboll" },
      { href: "/sport/tema/lugina", label: "Sporti në Luginë" },
      { href: "/sport/tema/formula-1", label: "Formula 1" },
      { href: "/reklamo", label: "Reklamo te Tempulli Sport" },
    ],
  },
  TECH_COLUMNS[2],
  TEMPULLI_COL,
];

export default function Footer({ className = "mt-12", variant = "main" }: { className?: string; variant?: "main" | "tech" | "sport" }) {
  const sport = variant === "sport";
  const tech = variant === "tech" || sport;
  const cols = sport ? SPORT_COLUMNS : tech ? TECH_COLUMNS : COLUMNS;
  const socials = SOCIAL.filter((s) => s.url);
  const year = new Date().getFullYear();

  return (
    <footer className={`tp-footer ${tech ? "tp-footer-tech" : ""} ${className}`} data-site-footer>
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        {/* Lart: marka + aplikacioni */}
        <div className="tp-f-line grid gap-8 border-b py-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            {sport ? (
              <Link href="/sport" aria-label="TEMPULLI SPORT" className="inline-block text-[28px]">
                <TempulliLogo variant="sport" size={36} />
              </Link>
            ) : tech ? (
              <Link href="/teknologji" aria-label="TEMPULLI TECH" className="inline-block text-[28px]">
                <TempulliLogo variant="tech" size={36} />
              </Link>
            ) : (
              <Link href="/" aria-label="TEMPULLI – Kryesore" className="inline-block text-[28px]">
                <TempulliLogo size={36} />
              </Link>
            )}
            <p className="tp-f-muted mt-4 max-w-md text-[15px] leading-relaxed">
              {sport
                ? "Lajme sportive në shqip: futboll, Kombëtarja, Superliga, shqiptarët në botë, rezultatet dhe tabelat e ligave."
                : tech
                ? "Teknologji, AI, telefona, kompjutera dhe lojëra në shqip. Specifikat, krahasimet, Tech Shop dhe serviset pranë teje."
                : "Lajme, zhvillime dhe histori nga Kosova, Lugina e Preshevës dhe bota. Të shpejta, të verifikuara, në shqip."}
            </p>
            <p className="tp-f-muted mt-3 text-[13px] leading-relaxed">
              Redaksitë: <span className="tp-f-strong font-semibold">Prishtinë</span> · <span className="tp-f-strong font-semibold">Bujanoc</span> (Lugina e Preshevës)
              <br />
              <a href="mailto:info@tempulli.info" className="tp-f-link font-semibold">info@tempulli.info</a> · Që nga 2019
            </p>
            {socials.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {socials.map((s) => (
                  <a key={s.key} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.name} title={s.name} className="tp-f-social">
                    <SocialIcon name={s.key} size={18} />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="tp-f-card flex flex-col gap-5 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="flex items-center gap-4">
              <span className="tp-f-appicon flex h-12 w-12 shrink-0 items-center justify-center rounded-xl" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
                  <path d="M11 18.5h2" />
                </svg>
              </span>
              <div>
                <p className="tp-f-strong text-base font-bold">Tempulli në telefon</p>
                <p className="tp-f-muted mt-0.5 text-sm">Lajmet e fundit dhe njoftimet për Breaking News, me një prekje.</p>
              </div>
            </div>
            <Link href="/app" className="tp-f-btn inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold">
              Shkarko aplikacionin
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v12m0 0-5-5m5 5 5-5M5 20h14" /></svg>
            </Link>
          </div>
        </div>

        {/* Mes: kolonat */}
        <nav aria-label="Lidhjet e Tempullit" className={`grid grid-cols-2 gap-x-6 gap-y-9 py-10 ${cols.length > 4 ? "md:grid-cols-3 lg:grid-cols-5" : "md:grid-cols-4"}`}>
          {cols.map((col) => (
            <div key={col.title}>
              <h3 className="tp-f-head mb-4 text-[11px] font-bold uppercase tracking-[0.18em]">{col.title}</h3>
              <ul className="space-y-2.5 text-[14px]">
                {col.links.map((l) => (
                  <li key={l.href + l.label}>
                    {l.external ? (
                      <a href={l.href} target="_blank" rel="noopener noreferrer" className="tp-f-link">{l.label}</a>
                    ) : (
                      <Link href={l.href} className="tp-f-link">{l.label}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {/* Poshte */}
        <div className="tp-f-muted tp-f-line flex flex-col items-center justify-between gap-3 border-t py-6 text-xs sm:flex-row">
          <p>© 2019–{year} TEMPULLI{sport ? " SPORT" : tech ? " TECH" : ""}. Të gjitha të drejtat e rezervuara. Ndalohet riprodhimi pa lejë.</p>
          <a href="#" className="tp-f-link inline-flex items-center gap-1.5 font-semibold">
            Kthehu lart
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path d="M6 10V2M2.5 5.5 6 2l3.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </div>
      </div>
    </footer>
  );
}
