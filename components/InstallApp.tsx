"use client";

import { useEffect, useState } from "react";
import { isInAppBrowser, isIos, isStandalone, subscribeToPush, getPushState, type PushState } from "../lib/push";

type BeforeInstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
type Device = "android" | "ios" | "desktop" | "inapp" | "installed";

const STEPS: Record<"android" | "ios" | "desktop" | "inapp", { title: string; steps: string[] }> = {
  android: {
    title: "Android (Chrome)",
    steps: ["Hape tempulli.info në Chrome", "Shtyp ⋮ lart djathtas", "Zgjidh “Install app” ose “Add to Home screen”", "Shtyp “Install” – gati!"],
  },
  ios: {
    title: "iPhone (Safari)",
    steps: ["Hape tempulli.info në Safari", "Shtyp Share (katrori me shigjetë) poshtë", "Zgjidh “Add to Home Screen”", "Shtyp “Add” – gati!"],
  },
  desktop: {
    title: "Kompjuter (Chrome / Edge)",
    steps: ["Hape tempulli.info", "Kliko ikonën “Install” djathtas në shiritin e adresës", "Kliko “Install” – Tempulli hapet si program"],
  },
  inapp: {
    title: "Je brenda Facebook / Instagram",
    steps: ["Shtyp ⋮ ose ⋯ lart djathtas", "Zgjidh “Open in Chrome” / “Open in Safari”", "Pastaj ndiq hapat për telefonin tënd"],
  },
};

export default function InstallApp() {
  const [device, setDevice] = useState<Device>("android");
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [push, setPush] = useState<PushState | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (isStandalone()) setDevice("installed");
    else if (isInAppBrowser()) setDevice("inapp");
    else if (isIos()) setDevice("ios");
    else if (/android/i.test(navigator.userAgent)) setDevice("android");
    else setDevice("desktop");

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    void getPushState().then(setPush);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  const tabs: ("android" | "ios" | "desktop")[] = ["android", "ios", "desktop"];
  const current = device === "installed" ? null : STEPS[device];

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-12 sm:px-6 lg:py-16">
      <div className="grid items-center gap-10 lg:grid-cols-[1fr_380px]">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f04b68]">Aplikacioni Tempulli</p>
          <h1 className="mt-3 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl">
            Lajmet në ekranin tënd,
            <br />
            me një prekje.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-white/60">
            Pa App Store, pa Google Play. Zë pak vend në telefon, hapet menjëherë dhe të njofton vetëm për lajmet më të rëndësishme.
          </p>

          <ul className="mt-6 grid gap-2 text-[15px] text-white/80 sm:grid-cols-2">
            {["⚡ Hapet shpejt, si aplikacion", "🔔 Njoftime për lajmet kryesore", "🌙 Pamje e zezë ose e bardhë", "📱 Android, iPhone dhe kompjuter"].map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap gap-3">
            {device === "installed" ? (
              <span className="rounded-xl border border-white/15 px-5 py-3 font-bold text-white">✓ Tempulli është i instaluar</span>
            ) : installEvent ? (
              <button
                type="button"
                onClick={async () => {
                  await installEvent.prompt();
                  const r = await installEvent.userChoice.catch(() => null);
                  if (r?.outcome === "accepted") setDone(true);
                  setInstallEvent(null);
                }}
                className="rounded-xl bg-[#D41C3D] px-6 py-3.5 text-base font-extrabold"
                style={{ color: "#fff" }}
              >
                📲 Instalo Tempullin
              </button>
            ) : (
              <a href="#hapat" className="rounded-xl bg-[#D41C3D] px-6 py-3.5 text-base font-extrabold" style={{ color: "#fff" }}>
                📲 Si ta instalosh
              </a>
            )}

            {push === "default" && (
              <button
                type="button"
                onClick={async () => setPush(await subscribeToPush())}
                className="rounded-xl border border-white/20 px-6 py-3.5 text-base font-bold text-white hover:bg-white/10"
              >
                🔔 Aktivizo njoftimet
              </button>
            )}
            {push === "subscribed" && <span className="rounded-xl border border-white/15 px-5 py-3.5 font-bold text-white/70">🔔 Njoftimet aktive ✓</span>}
          </div>
          {done && <p className="mt-3 text-sm font-bold text-green-400">✓ U instalua! Gjeje Tempullin në ekranin kryesor.</p>}
        </div>

        {/* Telefoni */}
        <div className="mx-auto w-[260px] rounded-[42px] border border-white/15 bg-[#151a22] p-3 shadow-2xl">
          <div className="flex h-[480px] flex-col items-center justify-center gap-4 rounded-[32px] bg-[#0B0D0F]">
            <img src="/icon-192.png" alt="Tempulli" className="h-24 w-24 rounded-[26px] shadow-lg" />
            <p className="text-2xl font-black tracking-tight text-white">
              TEMPULLI<span style={{ color: "#D41C3D" }}>.</span>
            </p>
            <p className="px-8 text-center text-sm text-white/50">Lajme nga Kosova, Lugina dhe bota</p>
          </div>
        </div>
      </div>

      {/* Hapat */}
      <section id="hapat" className="mt-16 scroll-mt-28">
        <h2 className="text-2xl font-extrabold">Si ta instalosh</h2>

        {device === "inapp" && current && (
          <div className="mt-5 rounded-2xl border border-amber-400/40 bg-amber-400/10 p-5">
            <p className="font-extrabold text-white">{current.title}</p>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-white/80">
              {current.steps.map((s) => <li key={s}>{s}</li>)}
            </ol>
          </div>
        )}

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {tabs.map((t) => {
            const active = device === t;
            return (
              <div
                key={t}
                className={`rounded-2xl border p-6 ${active ? "border-[#D41C3D] bg-[#151a22]" : "border-white/10"}`}
              >
                <p className="flex items-center justify-between font-extrabold text-white">
                  {STEPS[t].title}
                  {active && <span className="rounded-full bg-[#D41C3D] px-2.5 py-0.5 text-[10px] font-extrabold uppercase" style={{ color: "#fff" }}>Pajisja jote</span>}
                </p>
                <ol className="mt-4 space-y-3">
                  {STEPS[t].steps.map((s, i) => (
                    <li key={s} className="flex gap-3 text-sm text-white/75">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-extrabold text-white">{i + 1}</span>
                      {s}
                    </li>
                  ))}
                </ol>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
