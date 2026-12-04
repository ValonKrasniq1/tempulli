"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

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

  const allowedPaths: Record<string, string> = {
    "/kosove": "Kosova",
    "/sport": "Sport",
    "/category/bota": "Bota",
    "/category/magazina": "Magazina",
    "/category/shendeti": "Shëndeti",
    "/teknologji": "Teknologji",
  };

  let fallback = "/";

  if (category === "SPORT") {
    fallback = "/sport";
  } else if (
    category === "KOSOVË" ||
    subcategory === "Kosovë"
  ) {
    fallback = "/kosove";
  } else if (subcategory === "Shëndeti") {
    fallback = "/category/shendeti";
  } else if (category === "MAGAZINA") {
    fallback = "/category/magazina";
  } else if (
    ["Botë", "Evropë", "Rajon"].includes(subcategory || "")
  ) {
    fallback = "/category/bota";
  } else if (
    category === "TEKNOLOGJI" ||
    category === "TECH & AUTO"
  ) {
    fallback = "/teknologji";
  }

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