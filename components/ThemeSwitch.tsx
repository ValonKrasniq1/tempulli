"use client";
/* Light / System / Dark – ne meny (Tempulli dhe Tempulli Tech) */
import { useEffect, useState } from "react";
import { applyPref, getPref, MODE_EVENT, themeEnabled, type ModePref } from "../lib/theme";

const OPTS: { v: ModePref; label: string; icon: React.ReactNode }[] = [
  {
    v: "light",
    label: "Light",
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>,
  },
  {
    v: "system",
    label: "System",
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor" /></svg>,
  },
  {
    v: "dark",
    label: "Dark",
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11Z" /></svg>,
  },
];

export default function ThemeSwitch({ className = "", label, labelClass = "" }: { className?: string; label?: string; labelClass?: string }) {
  const [pref, setPref] = useState<ModePref>("dark");
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    setPref(getPref());
    themeEnabled().then(setEnabled);
    const on = (e: Event) => setPref((e as CustomEvent<ModePref>).detail);
    window.addEventListener(MODE_EVENT, on);
    // Kur je ne "System" dhe telefoni nderron pamjen, ndryshon edhe Tempulli
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const sys = () => getPref() === "system" && applyPref("system");
    mq.addEventListener("change", sys);
    return () => {
      window.removeEventListener(MODE_EVENT, on);
      mq.removeEventListener("change", sys);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div className={className}>
    {label && <p className={labelClass}>{label}</p>}
    <div role="radiogroup" aria-label="Pamja" className="tp-theme-switch grid w-full max-w-[440px] grid-cols-3 overflow-hidden rounded-full">
      {OPTS.map((o) => (
        <button
          key={o.v}
          type="button"
          role="radio"
          aria-checked={pref === o.v}
          onClick={() => {
            setPref(o.v);
            applyPref(o.v);
          }}
          className={`tp-theme-btn flex items-center justify-center gap-2 px-2 py-3 text-[13px] font-extrabold uppercase tracking-[.12em] ${pref === o.v ? "tp-theme-on" : ""}`}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
    </div>
  );
}
