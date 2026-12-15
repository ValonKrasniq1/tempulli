"use client";

import { useEffect, useState } from "react";
import { useActiveBanner, safeBannerLink } from "../lib/useActiveBanner";
import { trackAdEvent, useViewableImpression } from "../lib/adTracking";
import WeatherBackdrop, { weatherKind } from "./WeatherBackdrop";

import { EmojiText } from "./LineIcon";
export type City = { name: string; latitude: number; longitude: number; timezone: string };

export const CITIES: City[] = [
  { name: "Prishtinë", latitude: 42.6629, longitude: 21.1655, timezone: "Europe/Belgrade" },
  { name: "Prizren", latitude: 42.2139, longitude: 20.7397, timezone: "Europe/Belgrade" },
  { name: "Gjilan", latitude: 42.4635, longitude: 21.4694, timezone: "Europe/Belgrade" },
  { name: "Ferizaj", latitude: 42.3702, longitude: 21.1483, timezone: "Europe/Belgrade" },
  { name: "Pejë", latitude: 42.6591, longitude: 20.2883, timezone: "Europe/Belgrade" },
  { name: "Gjakovë", latitude: 42.3803, longitude: 20.4308, timezone: "Europe/Belgrade" },
  { name: "Mitrovicë", latitude: 42.8914, longitude: 20.866, timezone: "Europe/Belgrade" },
  { name: "Podujevë", latitude: 42.9106, longitude: 21.1939, timezone: "Europe/Belgrade" },
  { name: "Bujanoc", latitude: 42.4592, longitude: 21.7667, timezone: "Europe/Belgrade" },
  { name: "Preshevë", latitude: 42.3064, longitude: 21.6503, timezone: "Europe/Belgrade" },
  { name: "Shkup", latitude: 41.9981, longitude: 21.4254, timezone: "Europe/Skopje" },
  { name: "Tetovë", latitude: 42.0097, longitude: 20.9716, timezone: "Europe/Skopje" },
  { name: "Tiranë", latitude: 41.3275, longitude: 19.8187, timezone: "Europe/Tirane" },
];

/** Emrat qe vijne nga lokacioni (anglisht/serbisht) -> shqip */
const ALBANIAN_NAMES: Record<string, string> = {
  pristina: "Prishtinë", prishtina: "Prishtinë", priština: "Prishtinë", prishtine: "Prishtinë",
  prizren: "Prizren", gjilan: "Gjilan", gnjilane: "Gjilan", ferizaj: "Ferizaj", urosevac: "Ferizaj", uroševac: "Ferizaj",
  peja: "Pejë", pec: "Pejë", peć: "Pejë", gjakova: "Gjakovë", djakovica: "Gjakovë", đakovica: "Gjakovë",
  mitrovica: "Mitrovicë", podujevo: "Podujevë", podujeva: "Podujevë", bujanovac: "Bujanoc", presevo: "Preshevë", preševo: "Preshevë",
  medvedja: "Medvegjë", medveđa: "Medvegjë", skopje: "Shkup", tetovo: "Tetovë", tirana: "Tiranë", durres: "Durrës", durrës: "Durrës",
  vushtrri: "Vushtrri", vucitrn: "Vushtrri", vučitrn: "Vushtrri", suhareka: "Suharekë", "suva reka": "Suharekë", rahovec: "Rahovec", orahovac: "Rahovec",
  lipjan: "Lipjan", lipljan: "Lipjan", "kosovo polje": "Fushë Kosovë", "fushe kosove": "Fushë Kosovë", "fushë kosovë": "Fushë Kosovë",
  kamenica: "Kamenicë", vitina: "Viti", viti: "Viti", decani: "Deçan", dečani: "Deçan", istok: "Istog", klina: "Klinë",
  glogovac: "Drenas", drenas: "Drenas", malisevo: "Malishevë", mališevo: "Malishevë", kacanik: "Kaçanik", kačanik: "Kaçanik",
  struga: "Strugë", gostivar: "Gostivar", kumanovo: "Kumanovë", ulcinj: "Ulqin", vienna: "Vjenë", wien: "Vjenë",
  zurich: "Cyrih", zürich: "Cyrih", geneva: "Gjenevë", munich: "Mynih", münchen: "Mynih", london: "Londër", rome: "Romë", athens: "Athinë",
};

function albanianName(raw: string) {
  return ALBANIAN_NAMES[raw.trim().toLowerCase()] || raw.trim();
}

/** Distanca ne km midis dy pikave */
function distanceKm(aLat: number, aLon: number, bLat: number, bLon: number) {
  const rad = Math.PI / 180;
  const dLat = (bLat - aLat) * rad;
  const dLon = (bLon - aLon) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(aLat * rad) * Math.cos(bLat * rad) * Math.sin(dLon / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

/** Ikona + pershkrimi sipas motit dhe sipas dites/nates. */
export function describe(code: number, isDay: boolean): { icon: string; text: string } {
  if (code === 0) return isDay ? { icon: "☀️", text: "Kthjellët" } : { icon: "🌙", text: "Natë e kthjellët" };
  if (code === 1) return isDay ? { icon: "🌤️", text: "Kryesisht kthjellët" } : { icon: "🌙", text: "Kryesisht kthjellët" };
  if (code === 2) return isDay ? { icon: "⛅", text: "Pjesërisht vranët" } : { icon: "☁️", text: "Pjesërisht vranët" };
  if (code === 3) return { icon: "☁️", text: "Vranët" };
  if (code === 45 || code === 48) return { icon: "🌫️", text: "Mjegull" };
  if (code >= 51 && code <= 57) return { icon: "🌦️", text: "Rigim" };
  if (code >= 61 && code <= 67) return { icon: "🌧️", text: "Shi" };
  if (code >= 71 && code <= 77) return { icon: "❄️", text: "Borë" };
  if (code >= 80 && code <= 82) return { icon: isDay ? "🌦️" : "🌧️", text: "Rrebeshe shiu" };
  if (code === 85 || code === 86) return { icon: "🌨️", text: "Rrebeshe bore" };
  if (code >= 95) return { icon: "⛈️", text: "Stuhi" };
  return { icon: "☁️", text: "Vranët" };
}

export default function WeatherWidget() {
  const [city, setCity] = useState<City>(CITIES[0]);
  // qyteti i gjetur nga lokacioni i vizitorit (kur nuk eshte ne listen tone)
  const [nearby, setNearby] = useState<City | null>(null);
  const options = nearby ? [nearby, ...CITIES] : CITIES;
  const [weather, setWeather] = useState<{ t: number; feels: number | null; code: number; isDay: boolean } | null>(null);
  // Vetem per prove: ?moti=shi | bore | stuhi | mjegull | vrenet | diell | nate
  const [preview, setPreview] = useState<{ code: number; isDay: boolean } | null>(null);
  useEffect(() => {
    const map: Record<string, { code: number; isDay: boolean }> = {
      shi: { code: 63, isDay: true }, bore: { code: 73, isDay: true }, stuhi: { code: 95, isDay: false },
      mjegull: { code: 45, isDay: true }, vrenet: { code: 3, isDay: true }, diell: { code: 0, isDay: true }, nate: { code: 0, isDay: false },
    };
    const q = new URLSearchParams(window.location.search).get("moti");
    if (q && map[q]) queueMicrotask(() => setPreview(map[q]));
  }, []);
  // sponsori i motit mund te jete edhe vetem me emer (pa logo)
  const sponsor = useActiveBanner("weather-sponsor", false);
  const sponsorRef = useViewableImpression(sponsor?.id);

  useEffect(() => {
    // 1) Nese lexuesi e ka zgjedhur vete nje qytet, respektohet ajo zgjedhje.
    try {
      const saved = localStorage.getItem("tempulli-city");
      const found = CITIES.find((c) => c.name === saved);
      if (found) {
        queueMicrotask(() => setCity(found));
        return;
      }
    } catch {}

    // 2) Perndryshe, gjejme qytetin sipas lokacionit te tij (nga IP, pa i kerkuar leje).
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/visitor-location", { cache: "no-store" });
        if (!res.ok) return;
        const loc = await res.json();
        if (cancelled || typeof loc.latitude !== "number" || typeof loc.longitude !== "number") return;

        // Qyteti me i afert nga lista jone (brenda 15 km) -> perdoret ai, me emer shqip.
        let best: City | null = null;
        let bestKm = Infinity;
        for (const c of CITIES) {
          const km = distanceKm(loc.latitude, loc.longitude, c.latitude, c.longitude);
          if (km < bestKm) {
            bestKm = km;
            best = c;
          }
        }
        if (best && bestKm <= 15) {
          setCity(best);
          return;
        }

        // Ndryshe: shfaqim qytetin e tij (p.sh. Vjenë, Cyrih, Medvegjë).
        const own: City = {
          name: loc.city ? albanianName(loc.city) : "Afër jush",
          latitude: loc.latitude,
          longitude: loc.longitude,
          timezone: loc.timezone || "auto",
        };
        setNearby(own);
        setCity(own);
      } catch {}
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const endpoint =
          process.env.NEXT_PUBLIC_WEATHER_API_URL || "https://api.open-meteo.com/v1/forecast";
        const url = new URL(endpoint, window.location.origin);
        url.searchParams.set("latitude", String(city.latitude));
        url.searchParams.set("longitude", String(city.longitude));
        url.searchParams.set("current", "temperature_2m,apparent_temperature,weather_code,is_day");
        url.searchParams.set("timezone", city.timezone);
        const res = await fetch(url.toString());
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && typeof data.current?.temperature_2m === "number") {
          setWeather({
            t: Math.round(data.current.temperature_2m),
            feels: typeof data.current.apparent_temperature === "number" ? Math.round(data.current.apparent_temperature) : null,
            code: data.current.weather_code ?? 3,
            // is_day: 1 = dite, 0 = nate (sipas lindjes/perendimit te diellit ne ate qytet)
            isDay: data.current.is_day === undefined ? new Date().getHours() >= 6 && new Date().getHours() < 18 : data.current.is_day === 1,
          });
        }
      } catch {}
    }
    queueMicrotask(() => setWeather(null));
    void load();
    const timer = window.setInterval(load, 15 * 60 * 1000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [city]);

  function changeCity(name: string) {
    const found = options.find((c) => c.name === name);
    if (!found) return;
    setCity(found);
    try {
      // Qyteti i lokacionit nuk ruhet: here tjeter rigjendet automatikisht.
      if (found === nearby) localStorage.removeItem("tempulli-city");
      else localStorage.setItem("tempulli-city", found.name);
    } catch {}
  }

  const shown = weather && preview ? { ...weather, ...preview } : weather;
  const sponsorLink = safeBannerLink(sponsor?.link_url);
  const sponsorContent = sponsor ? (
    sponsor.image_url ? (
      <img src={sponsor.image_url} alt={sponsor.title} className="h-7 w-auto max-w-[140px] object-contain lg:h-6" />
    ) : (
      <span className="font-bold" style={{ color: "#fff" }}>{sponsor.title}</span>
    )
  ) : null;

  return (
    <div
      className="relative flex h-full min-h-[150px] flex-col justify-between overflow-hidden rounded-lg px-6 py-5 lg:min-h-0 lg:py-3.5"
      style={{ background: "#1b2433", color: "#fff", textShadow: "0 1px 2px rgba(0,0,0,.35)" }}
    >
      {shown && <WeatherBackdrop kind={weatherKind(shown.code)} isDay={shown.isDay} />}
      <div className="relative flex items-center justify-between gap-3">
        <label className="relative flex shrink-0 items-center gap-1.5">
          <select
            value={city.name}
            onChange={(e) => changeCity(e.target.value)}
            aria-label="Zgjidh qytetin"
            className="tp-wx-select min-w-0 cursor-pointer truncate pr-1 text-base font-semibold outline-none"
            style={{ fieldSizing: "content", maxWidth: "100%", color: "#fff", backgroundColor: "transparent", backgroundImage: "none", border: 0, padding: 0, boxShadow: "none", appearance: "none", WebkitAppearance: "none", MozAppearance: "none", colorScheme: "dark" }}
          >
            {options.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
          <svg className="pointer-events-none shrink-0" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path d="M2.5 4.5 6 8l3.5-3.5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </label>

        <div className="flex min-w-0 items-center gap-3">
          <span className="min-w-0 text-right">
            <span className="block text-3xl font-extrabold leading-none tracking-tight sm:text-4xl" style={{ color: "#fff" }}>
              {shown ? `${shown.t}°C` : "—"}
            </span>
            {shown && (
              <span className="mt-1 block text-xs font-semibold" style={{ color: "rgba(255,255,255,.8)" }}>
                {/* ne telefon: gjendja dhe "Ndjehet si" ne dy rreshta, pa u thyer ne mes */}
                <span className="block truncate sm:inline">{describe(shown.code, shown.isDay).text}</span>
                {shown.feels !== null && shown.feels !== shown.t && (
                  <span className="block whitespace-nowrap sm:inline"><span className="hidden sm:inline">{" · "}</span>Ndjehet si {shown.feels}°</span>
                )}
              </span>
            )}
            {shown && (
              <a href={`/moti?qyteti=${encodeURIComponent(city.name)}`} className="mt-1 block text-xs font-bold underline-offset-2 hover:underline" style={{ color: "#fff" }}>
                Parashikimi 7 ditë ›
              </a>
            )}
          </span>
          <span className="shrink-0 text-3xl leading-none" aria-hidden="true">
            {shown ? <EmojiText text={describe(shown.code, shown.isDay).icon} size="1em" /> : ""}
          </span>
        </div>
      </div>

      {sponsor && (
        <div ref={sponsorRef} className="relative mt-4 flex items-center gap-3 pt-3 text-[11px] uppercase tracking-wider lg:mt-2 lg:pt-2" style={{ borderTop: "1px solid rgba(255,255,255,.2)", color: "rgba(255,255,255,.75)" }}>
          <span>Moti mbështetet nga</span>
          {sponsorLink ? (
            <a href={sponsorLink} target="_blank" rel="noopener noreferrer sponsored" aria-label={sponsor.title} onClick={() => trackAdEvent(sponsor.id, "click")}>
              {sponsorContent}
            </a>
          ) : (
            sponsorContent
          )}
        </div>
      )}
    </div>
  );
}
