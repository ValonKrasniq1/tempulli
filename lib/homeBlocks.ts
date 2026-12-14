/* Blloqet e ballines me on/off nga Dashboard → Pamja & funksionet.
   Kur celesi mungon ne databaze, perdoret vlera "def". */
export const HOME_BLOCKS = [
  { key: "home_tech", label: "Tempulli Tech në ballinë", desc: "Lajmet e Tech + butonat Telefonat, Ndërto PC, Krahaso…", def: false },
  { key: "home_evente", label: "Eventet në Kosovë", desc: "Kalendari i eventeve dhe „Organizon një event?“", def: false },
  { key: "home_shpallje", label: "Shpallje (Punë & Shit–Bli)", desc: "Rreshti i shpalljeve me foto", def: false },
  { key: "home_shkurtesat", label: "Shkurtesat (Feed, Punë, Të ruajturat)", desc: "Tre shiritat e vegjël në fund të ballinës", def: false },
  { key: "home_plus", label: "Tempulli+ (podcastet)", desc: "Del vetëm kur ka përmbajtje", def: true },
  { key: "home_video", label: "Video Stories", desc: "Videot në fund të ballinës", def: true },
] as const;
export type HomeBlockKey = (typeof HOME_BLOCKS)[number]["key"];
