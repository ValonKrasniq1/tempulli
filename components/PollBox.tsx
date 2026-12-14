"use client";

/* Sondazhi ne ballinë. Shfaqet vetem kur ne admin ka nje sondazh te ndezur (ON).
   Nje vote per pajisje; pas votimit dalin rezultatet me perqindje. */

import { useEffect, useState } from "react";
import type React from "react";
import { supabase } from "../lib/supabase";

type Option = { id: number; label: string; votes: number };
type Poll = { id: number; question: string; total: number; options: Option[] };

function voterId() {
  try {
    let id = localStorage.getItem("visitor_id");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("visitor_id", id);
    }
    return id;
  } catch {
    return `anon-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
  }
}

export default function PollBox({ className = "", fallback = null }: { className?: string; fallback?: React.ReactNode }) {
  const [poll, setPoll] = useState<Poll | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [voted, setVoted] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    supabase.rpc("get_active_poll").then(({ data }) => {
      if (!active) return;
      setLoaded(true);
      if (!data) return;
      const p = data as Poll;
      setPoll(p);
      try {
        const saved = localStorage.getItem(`tempulli-poll-${p.id}`);
        if (saved) setVoted(Number(saved));
      } catch {}
    });
    return () => {
      active = false;
    };
  }, []);

  // Kur nuk ka sondazh aktiv, shfaqet paneli zevendesues (p.sh. "Sot")
  if (!poll || poll.options.length < 2) return loaded ? <>{fallback}</> : null;

  async function vote(optionId: number) {
    if (!poll || busy) return;
    setBusy(true);
    setError("");
    let data: Poll | null = null;
    try {
      const res = await fetch("/api/poll/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ poll: poll.id, option: optionId, voter: voterId() }),
      });
      const json = await res.json();
      if (!res.ok) {
        setBusy(false);
        setError(json?.error || "Vota nuk u regjistrua. Provo sërish.");
        return;
      }
      data = json as Poll;
    } catch {
      setBusy(false);
      setError("Vota nuk u regjistrua. Provo sërish.");
      return;
    }
    setBusy(false);
    if (data) setPoll(data as Poll);
    setVoted(optionId);
    try {
      localStorage.setItem(`tempulli-poll-${poll.id}`, String(optionId));
    } catch {}
  }

  const total = Math.max(0, poll.total);
  const many = poll.options.length > 8;

  return (
    <section className={`tp-poll rounded-xl p-5 sm:p-6 ${className}`} aria-label="Sondazh">
      <p className="tp-poll-label text-xs font-bold uppercase tracking-[0.18em]">Sondazh</p>
      <h2 className="tp-poll-q mt-2 text-xl font-extrabold leading-snug">{poll.question}</h2>

      {voted === null ? (
        <div className={`mt-4 flex flex-col gap-2 ${many ? "max-h-[360px] overflow-y-auto pr-1" : ""}`}>
          {poll.options.map((o) => (
            <button
              key={o.id}
              type="button"
              disabled={busy}
              onClick={() => vote(o.id)}
              className="tp-poll-opt min-h-[44px] rounded-lg px-4 py-2.5 text-left text-[15px] font-semibold transition disabled:opacity-60"
            >
              {o.label}
            </button>
          ))}
        </div>
      ) : (
        <ul className={`mt-4 flex flex-col gap-4 ${many ? "max-h-[360px] overflow-y-auto pr-1" : ""}`}>
          {poll.options.map((o) => {
            const pct = total ? Math.round((o.votes / total) * 100) : 0;
            const mine = o.id === voted;
            return (
              <li key={o.id}>
                <p className="tp-poll-q text-[15px]">
                  <span className="font-bold">{o.label}</span>{" "}
                  <span className="tp-poll-label">({pct}%, {o.votes.toLocaleString("de-DE")} {o.votes === 1 ? "votë" : "vota"})</span>
                  {mine && <span className="ml-1.5 text-xs font-bold" style={{ color: "#D41C3D" }}>✓ vota jote</span>}
                </p>
                <span className="tp-poll-track mt-1.5 block h-2.5 overflow-hidden rounded-full">
                  <span className="block h-full rounded-full transition-[width] duration-700" style={{ width: `${Math.max(pct, o.votes ? 2 : 0)}%`, background: "#D41C3D" }} />
                </span>
              </li>
            );
          })}
        </ul>
      )}

      <p className="tp-poll-label mt-4 text-xs">
        {voted === null ? "Kliko një përgjigje për të votuar." : `Gjithsej ${total.toLocaleString("de-DE")} vota`}
      </p>
      {error && <p className="mt-2 text-sm font-semibold" style={{ color: "#D41C3D" }}>{error}</p>}
    </section>
  );
}
