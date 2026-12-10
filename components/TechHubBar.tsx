/* Shiriti i Tempulli Tech: temat + Shop + Partneret. Perdoret ne /teknologji dhe faqet e Tech-ut. */
import Link from "next/link";
import { TECH_TOPICS } from "../lib/tech";

import LineIcon from "./LineIcon";
export default function TechHubBar({ active }: { active?: string }) {
  const chip = (on: boolean) => `${on ? "tp-t-btn" : "tp-t-chip"} shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold`;
  return (
    <div className="tp-t-surface mx-auto mt-4 max-w-[1280px] rounded-2xl px-4 py-3 sm:px-5">
      <div className="flex items-center gap-2 overflow-x-auto [scrollbar-width:none]">
        <Link href="/teknologji" className="mr-1 shrink-0 text-sm font-black">
          <span className="tp-t-title">TEMPULLI</span> <span className="tp-t-accent">TECH</span>
        </Link>
        <Link href="/teknologji" className={chip(active === "all")}>Të gjitha</Link>
        {TECH_TOPICS.map((t) => (
          <Link key={t.slug} href={`/teknologji/tema/${t.slug}`} className={chip(active === t.slug)}>{t.name}</Link>
        ))}
        <span className="tp-t-muted px-1">|</span>
        <Link href="/teknologji/shop" className={chip(active === "shop")}><LineIcon name="cart" /> Tech Shop</Link>
        <Link href="/teknologji/partneret" className={chip(active === "partneret")}><LineIcon name="wrench" /> Servise & dyqane</Link>
      </div>
    </div>
  );
}
