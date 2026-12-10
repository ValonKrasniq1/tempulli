"use client";

import { useEffect, useState } from "react";
import { getPushState, subscribeToPush, type PushState } from "../lib/push";

import LineIcon from "./LineIcon";
/* Kutia "Merr lajmet kryesore ne telefon" brenda faqes (ballina + artikujt).
   Fshihet vete kur lexuesi i ka aktivizuar njoftimet ose kur browser-i nuk i mbeshtet. */
export default function NotifyBox({ className = "" }: { className?: string }) {
  const [state, setState] = useState<PushState | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void getPushState().then(setState);
    const onChange = (e: Event) => setState((e as CustomEvent<PushState>).detail);
    window.addEventListener("tp-push-change", onChange);
    return () => window.removeEventListener("tp-push-change", onChange);
  }, []);

  if (!state || state === "subscribed" || state === "unsupported" || state === "denied") return null;

  const android = typeof navigator !== "undefined" && /android/i.test(navigator.userAgent);

  return (
    <section
      className={`relative overflow-hidden rounded-2xl border border-white/10 bg-[#151a22] p-5 sm:p-6 ${className}`}
      aria-label="Njoftimet e Tempullit"
    >
      <span className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[#D41C3D]/15 blur-2xl" />
      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#D41C3D] text-2xl" style={{ color: "#fff" }}>
            <LineIcon name="bell" />
          </span>
          <div>
            <p className="text-lg font-extrabold text-white">Merr lajmet kryesore në telefon</p>
            <p className="mt-1 text-sm text-white/60">
              {state === "in-app"
                ? android
                  ? "Ke hapur Tempullin brenda Facebook/Instagram. Shtyp ⋮ → “Open in Chrome”, pastaj aktivizoji njoftimet."
                  : "Ke hapur Tempullin brenda Facebook/Instagram. Shtyp ⋯ → “Open in Safari”, pastaj Share → Add to Home Screen."
                : state === "ios-install"
                  ? "Në iPhone: shtyp Share → “Add to Home Screen”, hape Tempullin nga ekrani dhe aktivizoji njoftimet."
                  : "Vetëm lajmet më të rëndësishme, 1–3 në ditë. Pa regjistrim. Mund t’i ndalosh kur të duash."}
            </p>
          </div>
        </div>

        {state === "default" && (
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setState(await subscribeToPush());
              setBusy(false);
            }}
            className="shrink-0 rounded-xl bg-[#D41C3D] px-5 py-3 text-sm font-extrabold disabled:opacity-60"
            style={{ color: "#fff" }}
          >
            {busy ? "Një moment..." : <><LineIcon name="bell" /> Aktivizo njoftimet</>}
          </button>
        )}
      </div>
    </section>
  );
}
