"use client";

import { useState } from "react";

/* Shperndaje lajmin: Facebook, WhatsApp, Viber, Telegram, X, kopjo linkun (+ menyja e telefonit) */
type Props = { url: string; title: string; accent?: string; label?: boolean; className?: string };

const I = {
  fb: <path d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v9h4v-9H16l.6-4h-3.1V8.9c0-.6.3-.9.9-.9z" />,
  wa: <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.7 1.2 1.6 2 1.1 1 2 1.3 2.3 1.4.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.1.1.6-.1 1.2z" />,
  vb: <path d="M12 2C6.6 2 3 4.7 3 10.3c0 3 1 5.2 2.9 6.5V21l3.2-2.4c.9.2 1.9.3 2.9.3 5.4 0 9-2.7 9-8.6S17.4 2 12 2zm4.4 12.4c-.3.6-1.2 1.2-1.8 1.1-2.9-.4-6.2-3.6-6.9-6.6-.1-.6.4-1.5 1-1.8.3-.1.6 0 .8.2l1 1.4c.2.3.2.7-.1.9l-.5.4c.4 1.3 1.4 2.4 2.7 2.9l.4-.5c.2-.3.6-.3.9-.1l1.4.9c.2.2.3.6.1.9z" />,
  tg: <path d="M21.5 3.6 2.9 10.8c-1.3.5-1.2 1.2-.2 1.5l4.7 1.5 1.8 5.6c.2.6.4.8.8.8.4 0 .6-.2.9-.5l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.8-1.2-1.5zM9.4 13.6l9-5.7c.4-.3.8-.1.5.2l-7.6 6.9-.3 3.2-1.6-4.6z" />,
  x: <path d="M17.8 3h3.1l-6.8 7.7 8 10.3h-6.2l-4.9-6.3L5.4 21H2.3l7.3-8.3L2 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z" />,
  link: <path d="M10.6 13.4a1 1 0 0 1 0-1.4l3.4-3.4a1 1 0 1 1 1.4 1.4L12 13.4a1 1 0 0 1-1.4 0zM8.5 19.5a4.5 4.5 0 0 1-3.2-7.7l2.1-2.1a1 1 0 1 1 1.4 1.4l-2.1 2.1a2.5 2.5 0 0 0 3.5 3.5l2.1-2.1a1 1 0 1 1 1.4 1.4l-2.1 2.1a4.5 4.5 0 0 1-3.1 1.4zm8.6-5.1a1 1 0 0 1-.7-1.7l2.1-2.1a2.5 2.5 0 0 0-3.5-3.5L12.9 9.2a1 1 0 1 1-1.4-1.4l2.1-2.1a4.5 4.5 0 0 1 6.4 6.4l-2.1 2.1a1 1 0 0 1-.8.2z" />,
};

export default function ShareBar({ url, title, accent = "#D41C3D", label = true, className = "" }: Props) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    { k: "fb", name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, bg: "#1877F2" },
    { k: "wa", name: "WhatsApp", href: `https://wa.me/?text=${t}%20${u}`, bg: "#25D366" },
    { k: "vb", name: "Viber", href: `viber://forward?text=${t}%20${u}`, bg: "#7360F2" },
    { k: "tg", name: "Telegram", href: `https://t.me/share/url?url=${u}&text=${t}`, bg: "#229ED9" },
    { k: "x", name: "X", href: `https://x.com/intent/post?url=${u}&text=${t}`, bg: "#000000" },
  ] as const;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {label && <span className="mr-1 text-sm font-bold text-white/70">Shpërndaje:</span>}
      {links.map((l) => (
        <a
          key={l.k}
          href={l.href}
          target={l.k === "vb" ? undefined : "_blank"}
          rel="noopener noreferrer"
          aria-label={`Shpërndaje në ${l.name}`}
          title={l.name}
          className="tp-t-white grid h-10 w-10 place-items-center rounded-full text-white transition-transform hover:-translate-y-0.5"
          style={{ background: l.bg, border: l.k === "x" ? "1px solid rgba(255,255,255,.2)" : undefined }}
        >
          <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true">{I[l.k]}</svg>
        </a>
      ))}
      <button
        type="button"
        onClick={copy}
        aria-label="Kopjo linkun"
        className="tp-t-white flex h-10 items-center gap-2 rounded-full px-4 text-sm font-bold text-white transition-colors"
        style={{ background: copied ? "#16a34a" : accent }}
      >
        <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true">{I.link}</svg>
        {copied ? "U kopjua ✓" : "Kopjo linkun"}
      </button>
    </div>
  );
}
