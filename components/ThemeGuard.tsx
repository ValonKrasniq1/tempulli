"use client";
/* Kur admini e ka fikur pamjen e bardhe, faqja mbetet e zeze per te gjithe */
import { useEffect } from "react";
import { applyPref, getPref, resolve, themeEnabled, THEME_ENABLED_EVENT } from "../lib/theme";

export default function ThemeGuard() {
  useEffect(() => {
    themeEnabled().then((on) => {
      window.dispatchEvent(new CustomEvent(THEME_ENABLED_EVENT, { detail: on }));
      if (!on && resolve(getPref()) !== "dark") applyPref("dark");
    });
  }, []);
  return null;
}
