"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { getPushState, isIos, isStandalone, registerServiceWorker, subscribeToPush, type PushState } from "../lib/push";

import LineIcon from "./LineIcon";
/* Ftesa pop-up per njoftimet / instalimin:
   - Vizita e pare: del pasi lexuesi leviz faqen ose rri ~10 sekonda (jo menjehere ne hyrje).
   - "Jo tani": del prape pas 5 vizitave te tjera.
   - Maksimumi 3 here gjithsej; asnjehere kur njoftimet jane aktive ose te bllokuara. */

type BeforeInstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
type Card = "push" | "install-ios" | "install" | null;

const KEY = "tp-prompt-v2";
const VISITS_BETWEEN = 5;
const MAX_SHOWS = 3;

type Memory = { visits: number; shows: number; nextAt: number; installNextAt: number };

function readMemory(): Memory {
  try {
    const m = JSON.parse(localStorage.getItem(KEY) || "null");
    if (m && typeof m.visits === "number") return m;
  } catch {}
  return { visits: 0, shows: 0, nextAt: 1, installNextAt: 1 };
}
function writeMemory(m: Memory) {
  try {
    localStorage.setItem(KEY, JSON.stringify(m));
  } catch {}
}

/** Numeron vizitat (nje vizite = nje sesion i browser-it). */
function countVisit(): Memory {
  const m = readMemory();
  try {
    if (!sessionStorage.getItem("tp-visit")) {
      sessionStorage.setItem("tp-visit", "1");
      m.visits += 1;
      writeMemory(m);
    }
  } catch {}
  return m;
}

function introPending() {
  try {
    return localStorage.getItem("tempulli-reading-mode-intro-v1") !== "seen";
  } catch {
    return false;
  }
}

/** Pret qe lexuesi te tregoje interes: leviz faqen ose rri 10 sekonda. */
function waitForEngagement(cb: () => void) {
  let done = false;
  const fire = () => {
    if (done) return;
    if (introPending()) return; // mos dil mbi ftesen e "menyres se leximit"
    done = true;
    cleanup();
    cb();
  };
  const onScroll = () => {
    if (window.scrollY > 600) fire();
  };
  const timer = window.setInterval(fire, 10_000);
  window.addEventListener("scroll", onScroll, { passive: true });
  function cleanup() {
    window.clearInterval(timer);
    window.removeEventListener("scroll", onScroll);
  }
  return cleanup;
}

export default function AppPrompts() {
  const pathname = usePathname() || "/";
  const [card, setCard] = useState<Card>(null);
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [busy, setBusy] = useState(false);
  const [installedToast, setInstalledToast] = useState(false);
  useEffect(() => {
    if (!installedToast) return;
    const t = window.setTimeout(() => setInstalledToast(false), 6000);
    return () => window.clearTimeout(t);
  }, [installedToast]);
  const hidden = pathname.startsWith("/admin") || pathname.startsWith("/raport") || pathname.startsWith("/login");

  // Numerimi i instalimeve te aplikacionit (Google Analytics → Events):
  // "app_install" kur instalohet (Android/kompjuter), "app_first_open" heren e pare qe hapet nga ikona (edhe iPhone)
  useEffect(() => {
    const ga = (name: string) => {
      try { (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag?.("event", name); } catch {}
    };
    const onInstalled = () => ga("app_install");
    window.addEventListener("appinstalled", onInstalled);
    try {
      const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
      if (standalone && !localStorage.getItem("tp-app-opened")) {
        localStorage.setItem("tp-app-opened", "1");
        ga("app_first_open");
      }
    } catch {}
    return () => window.removeEventListener("appinstalled", onInstalled);
  }, []);

  useEffect(() => {
    if (hidden) return;
    void registerServiceWorker();
    const memory = countVisit();

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);

    // Mbyll ftesen sapo njoftimet aktivizohen diku tjeter (meny / kuti)
    const onChange = (e: Event) => {
      const state = (e as CustomEvent<PushState>).detail;
      if (state === "subscribed" || state === "denied") setCard((c) => (c === "push" ? null : c));
    };
    window.addEventListener("tp-push-change", onChange);

    let cleanup = () => {};
    if (memory.shows < MAX_SHOWS && memory.visits >= memory.nextAt) {
      cleanup = waitForEngagement(async () => {
        const state = await getPushState();
        if (state === "default") setCard("push");
        else if (state === "ios-install" && !isStandalone()) setCard("install-ios");
      });
    }

    return () => {
      cleanup();
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("tp-push-change", onChange);
    };
  }, [hidden]);

  // Android/kompjuter: ofro instalimin kur njoftimet jane zgjidhur
  useEffect(() => {
    if (!installEvent || card || hidden || isStandalone()) return;
    const m = readMemory();
    if (m.visits < m.installNextAt) return;
    const t = window.setTimeout(async () => {
      const state = await getPushState();
      if (state === "subscribed" || state === "denied" || m.shows >= MAX_SHOWS) setCard("install");
    }, 20_000);
    return () => window.clearTimeout(t);
  }, [installEvent, card, hidden]);

  // Konfirmimi pas instalimit
  if (installedToast && !hidden) {
    return (
      <div className="fixed inset-x-3 bottom-24 z-[120] mx-auto max-w-sm rounded-2xl bg-green-600 p-4 text-center font-bold shadow-2xl" style={{ color: "#fff" }} role="status" onClick={() => setInstalledToast(false)}>
        ✓ Tempulli u instalua! Gjeje ikonën në ekranin kryesor.
      </div>
    );
  }

  if (hidden || !card) return null;

  /** "Jo tani": rishfaq pas 5 vizitave; numero shfaqjen. */
  function later(kind: "push" | "install") {
    const m = readMemory();
    if (kind === "push") {
      m.shows += 1;
      m.nextAt = m.visits + VISITS_BETWEEN;
    } else {
      m.installNextAt = m.visits + VISITS_BETWEEN;
    }
    writeMemory(m);
    setCard(null);
  }

  const shell =
    "fixed inset-x-3 bottom-24 z-[10000] mx-auto max-w-md rounded-2xl border border-white/10 bg-[#151a22] p-4 text-white shadow-2xl animate-[tpTickerIn_.4s_ease] md:inset-x-auto md:bottom-6 md:right-6 md:w-[380px]";

  if (card === "push") {
    return (
      <div className={shell} role="dialog" aria-label="Njoftimet">
        <div className="flex gap-3">
          <img src="/icon-192.png" alt="" className="h-11 w-11 shrink-0 rounded-xl" />
          <div className="min-w-0">
            <p className="font-extrabold text-white">Mos humb lajmet e rëndësishme</p>
            <p className="mt-0.5 text-sm text-white/70">Merr njoftim në telefon vetëm për lajmet kryesore. Mund t’i ndalosh kur të duash.</p>
          </div>
        </div>
        <div className="mt-3 flex justify-end gap-2">
          <button type="button" onClick={() => later("push")} className="rounded-lg px-4 py-2 text-sm font-bold text-white/70 hover:bg-white/10">
            Jo tani
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              const state = await subscribeToPush();
              setBusy(false);
              if (state === "subscribed" || state === "denied") setCard(null);
              else later("push");
            }}
            className="rounded-lg bg-[#D41C3D] px-4 py-2 text-sm font-extrabold disabled:opacity-60"
            style={{ color: "#fff" }}
          >
            <LineIcon name="bell" /> Po, njoftomë
          </button>
        </div>
      </div>
    );
  }

  if (card === "install-ios" && isIos()) {
    return (
      <div className={shell} role="dialog" aria-label="Instalo Tempullin">
        <div className="flex gap-3">
          <img src="/icon-192.png" alt="" className="h-11 w-11 shrink-0 rounded-xl" />
          <div className="min-w-0">
            <p className="font-extrabold text-white">Shto Tempullin në iPhone</p>
            <p className="mt-0.5 text-sm text-white/70">
              Shtyp <b className="text-white">Share</b> poshtë, pastaj <b className="text-white">“Add to Home Screen”</b>. Ashtu merr edhe njoftimet për lajmet kryesore.
            </p>
          </div>
        </div>
        <div className="mt-3 flex justify-end">
          <button type="button" onClick={() => later("push")} className="rounded-lg px-4 py-2 text-sm font-bold text-white/70 hover:bg-white/10">
            E kuptova
          </button>
        </div>
      </div>
    );
  }

  if (card === "install" && installEvent) {
    return (
      <div className={shell} role="dialog" aria-label="Instalo Tempullin">
        <div className="flex gap-3">
          <img src="/icon-192.png" alt="" className="h-11 w-11 shrink-0 rounded-xl" />
          <div className="min-w-0">
            <p className="font-extrabold text-white">Instalo Tempullin</p>
            <p className="mt-0.5 text-sm text-white/70">Lajmet në ekranin tënd, me një prekje.</p>
          </div>
        </div>
        <div className="mt-3 flex justify-end gap-2">
          <button type="button" onClick={() => later("install")} className="rounded-lg px-4 py-2 text-sm font-bold text-white/70 hover:bg-white/10">
            Jo tani
          </button>
          <button
            type="button"
            onClick={async () => {
              await installEvent.prompt();
              const r = await installEvent.userChoice.catch(() => null);
              setInstallEvent(null);
              later("install");
              if (r?.outcome === "accepted") setInstalledToast(true);
            }}
            className="rounded-lg bg-[#D41C3D] px-4 py-2 text-sm font-extrabold"
            style={{ color: "#fff" }}
          >
            <LineIcon name="smartphone" /> Instalo
          </button>
        </div>
      </div>
    );
  }

  return null;
}
