"use client";

import { useEffect, useState } from "react";
import { getPushState, subscribeToPush, unsubscribeFromPush, type PushState } from "../lib/push";

import LineIcon from "./LineIcon";
/* Butoni ne meny: "Aktivizo njoftimet" / "Njoftimet aktive". */
export default function NotifyToggle() {
  const [state, setState] = useState<PushState | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void getPushState().then(setState);
    const onChange = (e: Event) => setState((e as CustomEvent<PushState>).detail);
    window.addEventListener("tp-push-change", onChange);
    return () => window.removeEventListener("tp-push-change", onChange);
  }, []);

  if (!state || state === "unsupported") return null;

  if (state === "in-app") {
    const android = /android/i.test(navigator.userAgent);
    return (
      <div className="rounded-lg px-3 py-2.5 text-[15px] text-white">
        <p className="flex items-center gap-3 font-semibold">
          <span aria-hidden="true"><LineIcon name="bell" /></span> Njoftimet
        </p>
        <p className="mt-1 pl-8 text-xs leading-relaxed text-white/60">
          Ke hapur Tempullin brenda Facebook/Instagram, ku njoftimet nuk lejohen.{" "}
          {android
            ? "Shtyp ⋮ lart djathtas → “Open in Chrome” / “Hap në browser”, pastaj aktivizoji këtu."
            : "Shtyp ⋯ lart djathtas → “Open in Safari”, pastaj shto Tempullin në ekran (Share → Add to Home Screen)."}
        </p>
      </div>
    );
  }

  const label =
    state === "subscribed"
      ? "Njoftimet aktive ✓"
      : state === "denied"
        ? "Njoftimet janë bllokuar në browser"
        : state === "ios-install"
          ? "Njoftimet: shto Tempullin në ekran (Share → Add to Home Screen)"
          : "Aktivizo njoftimet";

  return (
    <button
      type="button"
      disabled={busy || state === "denied" || state === "ios-install"}
      onClick={async () => {
        setBusy(true);
        setState(state === "subscribed" ? await unsubscribeFromPush() : await subscribeToPush());
        setBusy(false);
      }}
      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[15px] font-semibold text-white transition-colors hover:bg-white/10 disabled:cursor-default disabled:opacity-70"
    >
      <span aria-hidden="true"><LineIcon name="bell" /></span>
      <span>{busy ? "Një moment..." : label}</span>
    </button>
  );
}
