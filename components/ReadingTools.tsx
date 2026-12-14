"use client";
/* Eksperienca e leximit (desktop + telefon):
   - shiriti i progresit ne krye
   - "X min lexim"
   - madhesia e tekstit A− / A+ (ruhet ne pajisje)
   - "Vazhdo ku mbete" kur lexuesi rikthehet te i njejti lajm */
import { useEffect, useState } from "react";

const SIZES = [0.9, 1, 1.1, 1.22]; // shumezuesi i tekstit
const KEY_FS = "tp-fs";
const posKey = (slug: string) => `tp-pos-${slug}`;


function applySize(i: number) {
  document.documentElement.style.setProperty("--tp-fs", String(SIZES[i]));
}

export default function ReadingTools({ slug, minutes, accent = "#D41C3D", compact = false }: { slug: string; minutes: number; accent?: string; compact?: boolean }) {
  const [size, setSize] = useState(1);
  const [progress, setProgress] = useState(0);
  const [resume, setResume] = useState<number | null>(null);

  // madhesia e ruajtur + pozicioni i meparshem
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const s = Number(localStorage.getItem(KEY_FS));
        if (s >= 0 && s < SIZES.length && localStorage.getItem(KEY_FS) !== null) {
          setSize(s);
          applySize(s);
        }
        const raw = localStorage.getItem(posKey(slug));
        if (raw) {
          const { y, t } = JSON.parse(raw) as { y: number; t: number };
          // vetem nese ka mbetur ne mes te lajmit dhe brenda 7 diteve
          if (y > 600 && Date.now() - t < 7 * 864e5) setResume(y);
        }
      } catch {}
    });
  }, [slug]);

  // progresi + ruajtja e pozicionit
  useEffect(() => {
    let raf = 0;
    let last = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const body = [...document.querySelectorAll<HTMLElement>(".tp-article-body")].find((el) => el.offsetParent !== null) || null;
        const end = body ? body.getBoundingClientRect().bottom + window.scrollY - window.innerHeight : document.body.scrollHeight - window.innerHeight;
        const p = end > 0 ? Math.min(1, Math.max(0, window.scrollY / end)) : 0;
        setProgress(p);
        if (window.scrollY > 600) setResume(null);
        const now = Date.now();
        if (now - last > 1500) {
          last = now;
          try {
            if (p > 0.95) localStorage.removeItem(posKey(slug));
            else localStorage.setItem(posKey(slug), JSON.stringify({ y: Math.round(window.scrollY), t: now }));
          } catch {}
        }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [slug]);

  const change = (d: number) => {
    const n = Math.min(SIZES.length - 1, Math.max(0, size + d));
    setSize(n);
    applySize(n);
    try {
      localStorage.setItem(KEY_FS, String(n));
    } catch {}
  };

  return (
    <>
      {/* Shiriti i progresit */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px]" aria-hidden="true">
        <div className="h-full origin-left transition-transform duration-150" style={{ background: accent, transform: `scaleX(${progress})` }} />
      </div>

      <div className={`tp-reading-tools flex items-center gap-3 ${compact ? "text-xs" : "text-sm"}`}>
        <span className="inline-flex items-center gap-1.5 font-semibold opacity-70">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
          {minutes} min lexim
        </span>
        <span className="inline-flex overflow-hidden rounded-full border border-current/20" style={{ borderColor: "rgba(127,127,127,.35)" }} role="group" aria-label="Madhësia e tekstit">
          <button type="button" onClick={() => change(-1)} disabled={size === 0} className="px-2.5 py-1 font-bold disabled:opacity-30" aria-label="Tekst më i vogël">A−</button>
          <button type="button" onClick={() => change(1)} disabled={size === SIZES.length - 1} className="border-l px-2.5 py-1 font-bold disabled:opacity-30" style={{ borderColor: "rgba(127,127,127,.35)" }} aria-label="Tekst më i madh">A+</button>
        </span>
      </div>

      {/* Vazhdo ku mbete */}
      {resume !== null && (
        <div className="fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 lg:bottom-8">
          <div className="flex items-center gap-2 rounded-full bg-[#1b1e22] py-1.5 pl-4 pr-1.5 text-sm text-white shadow-2xl ring-1 ring-white/10">
            <span>Vazhdo ku mbete?</span>
            <button type="button" onClick={() => { window.scrollTo({ top: resume, behavior: "smooth" }); setResume(null); }} className="rounded-full px-3 py-1.5 text-xs font-bold text-white" style={{ background: accent }}>Vazhdo</button>
            <button type="button" onClick={() => setResume(null)} className="px-2 text-white/50" aria-label="Mbyll">✕</button>
          </div>
        </div>
      )}
    </>
  );
}
