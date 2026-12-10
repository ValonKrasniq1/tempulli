"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { RUBRIKAT, rubrikaPath, toRubrika } from "../lib/rubrikat";

type Props = {
  category?: string | null;
  subcategory?: string | null;
};

export default function ArticleBackNav({
  category,
  subcategory,
}: Props) {
  const searchParams = useSearchParams();

  const from = searchParams.get("from");
  const rawPage = Number(searchParams.get("page") || "1");
  const page = Number.isSafeInteger(rawPage) && rawPage > 0
    ? rawPage
    : 1;

  // te gjitha faqet e rubrikave (dhe Tech) jane te lejuara si "kthehu te"
  const allowedPaths: Record<string, string> = {
    ...Object.fromEntries(RUBRIKAT.map((r) => [r.path, r.name])),
    "/teknologji": "Teknologji",
  };

  // rubrika e lajmit (edhe per lajmet me kategorite e vjetra)
  const fallback = rubrikaPath(toRubrika(category, subcategory));

  const path = from && Object.prototype.hasOwnProperty.call(allowedPaths, from)
    ? from
    : fallback;

  const label = allowedPaths[path] || "Kryesore";
  const href = page > 1 && path !== "/" && path !== "/teknologji"
    ? `${path}?page=${page}`
    : path;

  return (
    <nav className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-5">
      <Link
        href={href}
        className="inline-flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-white"
      >
        <span className="text-xl text-[#D41C3D]">←</span>
        Kthehu te {label}
      </Link>

      <Link
        href="/"
        className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-4 py-2 text-sm font-semibold hover:bg-white/10"
      >
        Kryesoret ↗
      </Link>
    </nav>
  );
}