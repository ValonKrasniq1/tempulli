"use client";
/* "Gjej pjesën": shkruaj pjesen -> lidhjet per dyqanet ne Kosove, Evrope dhe Amerike */
import { useState } from "react";
import { STORES } from "../lib/pcParts";

export function StoreLinks({ q, compact = false }: { q: string; compact?: boolean }) {
  return (
    <div className={`grid gap-3 ${compact ? "" : "sm:grid-cols-3"}`}>
      {STORES.map((s) => (
        <div key={s.region}>
          <p className="tp-t-muted text-[11px] font-bold uppercase tracking-wider">{s.flag} {s.region}</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {s.list.map((st) => {
              const href = st.url(q);
              const ext = href.startsWith("http");
              return (
                <a key={st.name} href={href} target={ext ? "_blank" : undefined} rel={ext ? "noopener noreferrer nofollow" : undefined} className="tp-t-chip rounded-full px-3 py-1.5 text-xs font-bold">
                  {st.name} {ext ? "↗" : ""}
                </a>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function PartSearch() {
  const [q, setQ] = useState("");
  const [shown, setShown] = useState("");
  return (
    <div className="tp-t-surface rounded-3xl p-5 sm:p-7">
      <p className="tp-t-kicker">Gjej pjesën</p>
      <h3 className="tp-t-mega tp-t-title mt-2 text-3xl">Ku ta blej?</h3>
      <p className="tp-t-text mt-1 text-sm">Shkruaj pjesën ose laptopin dhe hape kërkimin direkt në dyqanet e Kosovës, Evropës dhe Amerikës.</p>
      <form
        className="mt-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          setShown(q.trim());
        }}
      >
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="p.sh. RTX 4070 Super, Ryzen 7 7800X3D, MacBook Air M3" className="tp-t-field min-w-0 flex-1 rounded-xl px-4 py-3" />
        <button type="submit" className="tp-t-btn shrink-0 rounded-xl px-5 py-3 font-bold">Kërko</button>
      </form>
      {shown && (
        <div className="mt-5">
          <StoreLinks q={shown} />
        </div>
      )}
      <p className="tp-t-muted mt-4 text-xs">Lidhjet hapin kërkimin në dyqanin e jashtëm. Tempulli nuk shet dhe nuk merr pagesë nga këto dyqane.</p>
    </div>
  );
}
