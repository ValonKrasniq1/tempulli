"use client";

import Link from "next/link";

export default function DesktopViewButton({
  brand = "info",
}: {
  brand?: "info" | "tech";
}) {
  const href = brand === "tech"
    ? "/category/teknologji"
    : "/";

  return (
    <Link
      href={href}
      title="Kalo në pamjen Desktop"
      aria-label="Kalo në pamjen Desktop"
      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/20 bg-white/5 px-2.5 py-2 text-[11px] font-bold text-white hover:bg-white/10"
    >
      <svg
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="4" width="18" height="14" rx="2" />
        <path d="M8 21h8M12 18v3" />
      </svg>
      <span>Desktop</span>
    </Link>
  );
}