"use client";

/* Edicionet e Tempullit: Të gjitha (parazgjedhja), Kosovë, Lugina e Preshevës, Diaspora.
   Cdo vizite e re fillon me "Të gjitha". Kur lexuesi zgjedh nje edicion, ballina tregon vetem
   lajmet e atij edicioni; zgjedhja mbahet vetem gjate vizites (sessionStorage), qe te mos
   humbet kur lexuesi hap nje lajm dhe kthehet ne ballinë. */

import { useEffect, useState } from "react";

export type EditionKey = "te-gjitha" | "kosove" | "lugina" | "diaspora";

export const EDITIONS: { key: EditionKey; label: string; desc: string; rubrika: string; places: { name: string; q: string }[] }[] = [
  { key: "te-gjitha", label: "Të gjitha", desc: "Të gjitha lajmet e Tempullit", rubrika: "", places: [] },
  {
    key: "kosove",
    label: "Kosovë",
    desc: "Vetëm lajme nga Kosova",
    rubrika: "Kosova",
    places: [["Prishtinë", "Prishtin"], ["Prizren", "Prizren"], ["Gjilan", "Gjilan"], ["Pejë", "Pej"], ["Ferizaj", "Ferizaj"], ["Mitrovicë", "Mitrovic"], ["Gjakovë", "Gjakov"], ["Podujevë", "Podujev"]].map(([n, q]) => ({ name: n, q })),
  },
  {
    key: "lugina",
    label: "Lugina e Preshevës",
    desc: "Preshevë, Bujanoc, Medvegjë",
    rubrika: "Lugina e Preshevës",
    places: [
      { name: "Preshevë", q: "Preshev" },
      { name: "Bujanoc", q: "Bujano" },
      { name: "Medvegjë", q: "Medvegj" },
    ],
  },
  {
    key: "diaspora",
    label: "Diaspora",
    desc: "Për mërgimtarët dhe udhëtimet në kufi",
    rubrika: "Diaspora",
    places: [
      { name: "Gjermani", q: "Gjermani" },
      { name: "Zvicër", q: "Zvicër" },
      { name: "Austri", q: "Austri" },
      { name: "Itali", q: "Itali" },
      { name: "Suedi", q: "Suedi" },
      { name: "SHBA", q: "SHBA" },
      { name: "Kufiri sot", q: "" },
    ],
  },
];

const KEY = "tempulli-edicioni";
const EVT = "tp-edition-change";

export function editionOf(key: string | null | undefined) {
  return EDITIONS.find((e) => e.key === key) || EDITIONS[0];
}

export function setEdition(key: EditionKey) {
  try {
    sessionStorage.setItem(KEY, key);
  } catch {}
  window.dispatchEvent(new CustomEvent(EVT, { detail: key }));
}

export function useEdition() {
  const [key, setKey] = useState<EditionKey>("te-gjitha");

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = sessionStorage.getItem(KEY);
    } catch {}
    if (saved && EDITIONS.some((e) => e.key === saved)) setKey(saved as EditionKey);
    const on = (e: Event) => setKey((e as CustomEvent).detail as EditionKey);
    window.addEventListener(EVT, on);
    return () => window.removeEventListener(EVT, on);
  }, []);

  return [key, (k: EditionKey) => setEdition(k)] as const;
}
