/* Pozicionet e reklamave – nje burim i vetem per dashboard-in.
   Cdo baner ka foton kryesore (kompjuter) dhe, opsionalisht, nje foto per telefon 1080 x 360. */

export type AdPositionInfo = {
  key: string;
  title: string;
  size: string;          // madhesia e fotos qe duhet pergatitur
  desktopSize: string;   // si shfaqet në kompjuter
  mobileSize: string;    // si shfaqet në telefon
  description: string;   // ku gjendet ne faqe
  tip?: string;          // keshille per dizajnin
  live: boolean;         // a shfaqet aktualisht ne portal
};

export const AD_POSITIONS: AdPositionInfo[] = [
  {
    key: "billboard",
    title: "Billboard (lart)",
    size: "Kompjuter 1800 × 250 px · Telefon 1080 × 360 px",
    desktopSize: "Gjerësia e plotë e faqes, ~1230 × 170 px",
    mobileSize: "Me foto telefoni ~360 × 120 px (pa të: ~360 × 50 px)",
    description: "Ballina – menjëherë poshtë menysë, mbi lajmin kryesor. Vendi më i shikuar në portal.",
    tip: "Ngarko edhe foton për telefon (1080 × 360) – pa të, në telefon baneri del shumë i hollë.",
    live: true,
  },
  {
    key: "hero",
    title: "Hero (pranë motit)",
    size: "Kompjuter 1650 × 300 px · Telefon 1080 × 360 px",
    desktopSize: "Djathtas kutisë së motit, ~830 × 150 px",
    mobileSize: "Poshtë motit; me foto telefoni ~360 × 120 px (pa të: ~360 × 65 px)",
    description: "Ballina – pas lajmeve kryesore, në të njëjtin rresht me kutinë e motit.",
    live: true,
  },
  {
    key: "sidebar",
    title: "Sidebar 300 × 250 (anash)",
    size: "600 × 500 px (300 × 250 në dyfish, për ekrane të qarta)",
    desktopSize: "Kolona djathtas, ~300 × 250 px – ngjitet ndërsa lexuesi lëviz",
    mobileSize: "Nuk shfaqet në telefon",
    description: "Ballina – nën „Sot në Tempulli“; dhe në çdo lajm, në kolonën anash (desktop).",
    tip: "Formati më i shitur në botë: shumica e reklamuesve e kanë gati banerin 300 × 250.",
    live: true,
  },
  {
    key: "latest-news",
    title: "Pas “Lajmet e fundit”",
    size: "Kompjuter 1800 × 250 px · Telefon 1080 × 360 px",
    desktopSize: "Gjerësia e plotë, ~1230 × 170 px",
    mobileSize: "Me foto telefoni ~360 × 120 px (pa të: ~360 × 50 px)",
    description: "Ballina – pas seksionit “Lajmet e fundit”, para “Video të shkurtra”.",
    live: true,
  },
  {
    key: "footer",
    title: "Footer (poshtë)",
    size: "Kompjuter 1800 × 250 px · Telefon 1080 × 360 px",
    desktopSize: "Gjerësia e plotë, ~1230 × 170 px",
    mobileSize: "Me foto telefoni ~360 × 120 px (pa të: ~360 × 50 px)",
    description: "Ballina – në fund të faqes, menjëherë para footer-it.",
    live: true,
  },
  {
    key: "sticky-mobile",
    title: "Sticky Mobile",
    size: "1080 × 200 px",
    desktopSize: "Nuk shfaqet në kompjuter",
    mobileSize: "I ngjitur poshtë ekranit, ~390 × 72 px",
    description: "Vetëm në telefon – qëndron gjithmonë i dukshëm në fund të ekranit gjatë leximit.",
    tip: "Pa tekst të vogël; një mesazh i shkurtër + logo.",
    live: true,
  },
  {
    key: "skin-left",
    title: "Baner anësor – Majtas",
    size: "300 × 900 px",
    desktopSize: "Vertikal majtas, deri në 300 px gjerësi",
    mobileSize: "Nuk shfaqet në telefon",
    description: "Ballina – në anën e majtë, jashtë lajmeve. Shfaqet vetëm në ekrane të gjera (1700px+) dhe qëndron i fiksuar gjatë lëvizjes.",
    tip: "Rekomandohet të shitet bashkë me Djathtas si paket.",
    live: true,
  },
  {
    key: "skin-right",
    title: "Baner anësor – Djathtas",
    size: "300 × 900 px",
    desktopSize: "Vertikal djathtas, deri në 300 px gjerësi",
    mobileSize: "Nuk shfaqet në telefon",
    description: "Ballina – në anën e djathtë, jashtë lajmeve. Shfaqet vetëm në ekrane të gjera (1700px+) dhe qëndron i fiksuar gjatë lëvizjes.",
    live: true,
  },
  {
    key: "weather-sponsor",
    title: "Sponsor i motit",
    size: "Logo 280 × 56 px (PNG pa sfond)",
    desktopSize: "Brenda kutisë së motit, logo ~140 × 28 px",
    mobileSize: "E njëjta",
    description: "Ballina – brenda kutisë së motit: “Moti mbështetet nga [logo]”. Pa logo, shfaqet emri nga fusha Titulli.",
    tip: "Logo e bardhë ose e çelët – sfondi i kutise është i errët.",
    live: true,
  },
  {
    key: "campaign",
    title: "Campaign Banner",
    size: "1800 × 120 px",
    desktopSize: "—",
    mobileSize: "—",
    description: "NUK shfaqet aktualisht në dizajnin e ri të ballinës.",
    live: false,
  },
  {
    key: "sidebar",
    title: "Sidebar Banner",
    size: "600 × 600 px",
    desktopSize: "—",
    mobileSize: "—",
    description: "NUK shfaqet aktualisht – dizajni i ri nuk ka kolone anësore.",
    live: false,
  },
];

export function getAdPosition(key: string): AdPositionInfo {
  return (
    AD_POSITIONS.find((p) => p.key === key) || {
      key,
      title: key.replaceAll("-", " "),
      size: "—",
      desktopSize: "—",
      mobileSize: "—",
      description: "Pozicion i panjohur.",
      live: false,
    }
  );
}
