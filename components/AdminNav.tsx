"use client";
/* Menyja e adminit: e ndare ne "Të përbashkëta", "Tempulli.info" dhe "Tempulli Tech".
   Desktop: kolone majtas. Telefon/tablet: shirit lart + menyja qe hapet. */
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import TempulliLogo from "./TempulliLogo";
import AdminThemeSwitch from "./AdminThemeSwitch";

import { EmojiText } from "./LineIcon";
type Item = { href: string; label: string; icon: string };
export const ADMIN_GROUPS: { title: string; color: string; items: Item[] }[] = [
  {
    title: "Përmbajtja",
    color: "#d41c3d",
    items: [
      { href: "/admin", label: "Pasqyra", icon: "🏠" },
      { href: "/admin/articles", label: "Lajmet", icon: "📝" },
      { href: "/admin/breaking", label: "Breaking News", icon: "⚡" },
      { href: "/admin/live", label: "LIVE Updates", icon: "🔴" },
      { href: "/admin/rss", label: "Burimet & RSS", icon: "📰" },
      { href: "/admin/postime", label: "Postime & Story", icon: "🎨" },
      { href: "/admin/reels", label: "Reels", icon: "🎬" },
      { href: "/admin/video-stories", label: "Video Stories", icon: "🎬" },
      { href: "/admin/programet", label: "Programet", icon: "📺" },
      { href: "/admin/njoftimet", label: "Njoftimet push", icon: "🔔" },
      { href: "/admin/sondazhet", label: "Sondazhet", icon: "📊" },
      { href: "/admin/trendet", label: "Trendet", icon: "🔥" },
    ],
  },
  {
    title: "Shpalljet",
    color: "#d41c3d",
    items: [
      { href: "/admin/shpalljet", label: "Punë · Shit–Bli", icon: "🏷️" },
      { href: "/admin/planet", label: "Planet e Punës", icon: "💼" },
      { href: "/admin/autosallone", label: "Autosallonet", icon: "🚙" },
      { href: "/admin/evente", label: "Eventet", icon: "📅" },
    ],
  },
  {
    title: "Të ardhurat",
    color: "#d41c3d",
    items: [
      { href: "/admin/advertising", label: "Reklamat", icon: "📣" },
      { href: "/admin/advertising/kerkesat", label: "Kërkesat për reklama", icon: "🧾" },
      { href: "/admin/advertising/cmimet", label: "Çmimet e reklamave", icon: "💶" },
      { href: "/admin/analytics", label: "Statistikat", icon: "📊" },
      { href: "/admin/analytics/lajmet", label: "Lajmet & lexuesit", icon: "📰" },
    ],
  },
  {
    title: "Portali",
    color: "#d41c3d",
    items: [
      { href: "/admin/sherbime", label: "Rryma & Nafta sot", icon: "⚡" },
      { href: "/admin/kufiri", label: "Kufiri sot", icon: "🚗" },
      { href: "/admin/pamja", label: "Pamja & funksionet", icon: "🌓" },
      { href: "/admin/rreth-nesh", label: "Rreth nesh & Politika", icon: "ℹ️" },
      { href: "/admin/gabimet", label: "Gabimet / 404", icon: "⚠️" },
    ],
  },
  {
    title: "Tempulli Tech",
    color: "#288B5F",
    items: [
      { href: "/admin/tech", label: "Partnerët & Tempulli+", icon: "🔧" },
      { href: "/admin/telefona", label: "Telefonat & Laptopët", icon: "📱" },
    ],
  },
];
function isActive(path: string, href: string) {
  if (href === "/admin/advertising" && /^\/admin\/advertising\/(kerkesat|cmimet)/.test(path)) return false;
  if (href === "/admin/analytics" && path.startsWith("/admin/analytics/lajmet")) return false;
  return href === "/admin" ? path === "/admin" : path === href || path.startsWith(href + "/");
}

function Groups({ path, onPick }: { path: string; onPick?: () => void }) {
  return (
    <div className="space-y-5">
      {ADMIN_GROUPS.map((g) => (
        <div key={g.title}>
          <p className="mb-1.5 px-3 text-[10px] font-extrabold uppercase tracking-[.16em]" style={{ color: g.color === "#288B5F" ? "var(--side-green)" : "var(--side-muted)" }}>
            {g.title}
          </p>
          <div className="space-y-0.5">
            {g.items.map((it) => {
              const on = isActive(path, it.href);
              return (
                <Link
                  key={it.href}
                  href={it.href}
                  onClick={onPick}
                  aria-current={on ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${on ? "" : "tp-side-hover"}`}
                  style={on ? { background: g.color === "#288B5F" ? "var(--side-on-green)" : "var(--side-on-red)", color: g.color === "#288B5F" ? "var(--side-on-green-fg)" : "var(--side-on-red-fg)" } : { color: "var(--side-link)" }}
                >
                  <span className="flex w-5 justify-center text-base leading-none" aria-hidden="true"><EmojiText text={it.icon} size={18} /></span>
                  <span className="min-w-0 truncate">{it.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function SiteLinks() {
  return (
    <div className="grid gap-2">
      <a href="/" target="_blank" className="block rounded-xl border border-[#d41c3d] px-4 py-2.5 text-center text-sm font-extrabold text-[#d41c3d] transition hover:bg-[#d41c3d] hover:text-white">
        Shiko Tempulli.info ↗
      </a>
      <a href="/teknologji" target="_blank" className="block rounded-xl border border-[#288B5F] px-4 py-2.5 text-center text-sm font-extrabold text-[#288B5F] transition hover:bg-[#288B5F] hover:text-white">
        Shiko Tempulli Tech ↗
      </a>
    </div>
  );
}

export function AdminSidebar({ logout }: { logout: React.ReactNode }) {
  const path = usePathname() || "";
  return (
    <aside className="tp-admin-side hidden w-64 shrink-0 lg:block xl:w-72" style={{ background: "var(--side-bg)", color: "var(--side-fg)" }}>
      <div className="sticky top-0 flex h-screen flex-col">
        <div className="px-5 pb-4 pt-6">
          <Link href="/admin" className="inline-flex items-center gap-2 text-[22px] font-black tracking-tight">
            <TempulliLogo size={28} showName={false} />
            <span style={{ color: "var(--side-title)" }}>Admin</span>
          </Link>
          <Link href="/admin/articles" className="mt-5 flex items-center justify-center rounded-xl px-4 py-3 text-sm font-extrabold" style={{ background: "#d41c3d", color: "#fff" }}>
            + Lajm i ri
          </Link>
        </div>
        <nav aria-label="Menyja e adminit" className="flex-1 overflow-y-auto px-3 pb-6 [scrollbar-width:thin]">
          <Groups path={path} />
        </nav>
        <div className="tp-admin-side-foot space-y-3 border-t p-4" style={{ borderColor: "var(--side-border)" }}>
          <AdminThemeSwitch />
          <SiteLinks />
          {logout}
        </div>
      </div>
    </aside>
  );
}

export function AdminTopbar({ logout }: { logout: React.ReactNode }) {
  const path = usePathname() || "";
  const [open, setOpen] = useState(false);
  const current = ADMIN_GROUPS.flatMap((g) => g.items.map((i) => ({ ...i, g }))).find((i) => isActive(path, i.href));

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="sticky top-0 z-40 -mx-4 mb-5 border-b bg-white sm:-mx-6 lg:hidden">
      <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/admin" className="inline-flex min-w-0 items-center gap-2">
          <TempulliLogo size={24} showName={false} />
          <span className="truncate text-base font-extrabold text-gray-900">
            {current ? <><span aria-hidden="true"><EmojiText text={current.icon} size={16} /></span> {current.label}</> : "Admin"}
          </span>
        </Link>
        <button type="button" onClick={() => setOpen(true)} className="inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-extrabold">
          ☰ Menyja
        </button>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 flex">
          <button type="button" aria-label="Mbyll menynë" className="flex-1 bg-black/40" onClick={() => setOpen(false)} />
          <div className="tp-admin-side flex h-full w-[86%] max-w-sm flex-col shadow-2xl" style={{ background: "var(--side-bg)", color: "var(--side-fg)" }}>
            <div className="flex h-14 items-center justify-between border-b px-4" style={{ borderColor: "var(--side-border)" }}>
              <span className="inline-flex items-center gap-2 text-lg font-black" style={{ color: "var(--side-title)" }}><TempulliLogo size={24} showName={false} /> Admin</span>
              <button type="button" onClick={() => setOpen(false)} aria-label="Mbyll" className="tp-side-hover flex h-10 w-10 items-center justify-center rounded-full text-xl" style={{ color: "var(--side-title)" }}>×</button>
            </div>
            <nav aria-label="Menyja e adminit" className="flex-1 overflow-y-auto px-3 py-5">
              <Groups path={path} onPick={() => setOpen(false)} />
            </nav>
            <div className="space-y-3 border-t p-4">
              <AdminThemeSwitch />
              <SiteLinks />
              {logout}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
