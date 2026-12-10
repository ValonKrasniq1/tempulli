"use client";
/* Light / System / Dark per panelin e adminit (ruhet vecmas nga pamja e portalit) */
import { useEffect, useState } from "react";

import { EmojiText } from "./LineIcon";
type P = "light" | "system" | "dark";
const KEY = "tempulli-admin-mode";
const EVT = "tp-admin-mode";

function resolve(p: P) {
  return p === "system" ? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : p;
}
export function applyAdmin(p: P) {
  document.documentElement.dataset.adminMode = resolve(p);
  try {
    localStorage.setItem(KEY, p);
  } catch {}
  window.dispatchEvent(new CustomEvent(EVT, { detail: p }));
}
function getP(): P {
  try {
    const v = localStorage.getItem(KEY);
    return v === "dark" || v === "system" ? v : "light";
  } catch {
    return "light";
  }
}

/* Skripti qe vendos pamjen para se te shfaqet faqja (pa "shkrepje") */
export const ADMIN_MODE_SCRIPT = `try{var p=localStorage.getItem('${KEY}');var d=p==='dark'||(p==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.adminMode=d?'dark':'light'}catch(e){}`;

const OPTS: { v: P; label: string; icon: string }[] = [
  { v: "light", label: "Light", icon: "☀" },
  { v: "system", label: "System", icon: "◐" },
  { v: "dark", label: "Dark", icon: "☾" },
];

export default function AdminThemeSwitch() {
  const [p, setP] = useState<P>("light");
  useEffect(() => {
    const cur = getP();
    queueMicrotask(() => setP(cur));
    const on = (e: Event) => setP((e as CustomEvent<P>).detail);
    window.addEventListener(EVT, on);
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const sys = () => getP() === "system" && applyAdmin("system");
    mq.addEventListener("change", sys);
    return () => {
      window.removeEventListener(EVT, on);
      mq.removeEventListener("change", sys);
    };
  }, []);

  return (
    <div>
      <p className="mb-2 px-1 text-[11px] font-extrabold uppercase tracking-[.14em] text-gray-500">Pamja e panelit</p>
      <div role="radiogroup" aria-label="Pamja e panelit" className="tp-adm-switch grid grid-cols-3 overflow-hidden rounded-full">
        {OPTS.map((o) => (
          <button
            key={o.v}
            type="button"
            role="radio"
            aria-checked={p === o.v}
            onClick={() => {
              setP(o.v);
              applyAdmin(o.v);
            }}
            className={`tp-adm-switch-btn flex items-center justify-center gap-1 px-1 py-2 text-[11px] font-extrabold uppercase tracking-wider ${p === o.v ? "tp-adm-switch-on" : ""}`}
          >
            <span aria-hidden="true"><EmojiText text={o.icon} /></span>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
