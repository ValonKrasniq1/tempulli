"use client";

import { useEffect, useState } from "react";
import { useActiveBanner, safeBannerLink } from "../lib/useActiveBanner";
import { trackAdEvent, useViewableImpression } from "../lib/adTracking";

type City = { name: string; latitude: number; longitude: number; timezone: string };

const CITIES: City[] = [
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

function symbol(code: number) {
  if (code === 0) return "☀️";
  if (code === 1 || code === 2) return "🌤️";
  if (code === 3) return "☁️";
  if (code === 45 || code === 48) return "🌫️";
  if (code >= 51 && code <= 67) return "🌧️";
  if (code >= 71 && code <= 77) return "❄️";
  if (code >= 80 && code <= 82) return "🌦️";
  if (code === 85 || code === 86) return "🌨️";
  if (code >= 95) return "⛈️";
  return "☁️";
}

export default function WeatherWidget() {
  const [city, setCity] = useState<City>(CITIES[0]);
  const [weather, setWeather] = useState<{ t: number; code: number } | null>(null);
  const sponsor = useActiveBanner("weather-sponsor");
  const sponsorRef = useViewableImpression(sponsor?.id);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("tempulli-city");
      const found = CITIES.find((c) => c.name === saved);
      if (found) setCity(found);
    } catch {}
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
        url.searchParams.set("current", "temperature_2m,weather_code");
        url.searchParams.set("timezone", city.timezone);
        const res = await fetch(url.toString());
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && typeof data.current?.temperature_2m === "number") {
          setWeather({ t: Math.round(data.current.temperature_2m), code: data.current.weather_code ?? 3 });
        }
      } catch {}
    }
    setWeather(null);
    void load();
    const timer = window.setInterval(load, 15 * 60 * 1000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [city]);

  function changeCity(name: string) {
    const found = CITIES.find((c) => c.name === name);
    if (!found) return;
    setCity(found);
    try {
      localStorage.setItem("tempulli-city", found.name);
    } catch {}
  }

  const sponsorLink = safeBannerLink(sponsor?.link_url);
  const sponsorContent = sponsor ? (
    sponsor.image_url ? (
      <img src={sponsor.image_url} alt={sponsor.title} className="h-7 w-auto max-w-[140px] object-contain" />
    ) : (
      <span className="font-bold text-white">{sponsor.title}</span>
    )
  ) : null;

  return (
    <div className="flex h-full min-h-[150px] flex-col justify-between overflow-hidden rounded-lg border border-white/10 bg-[#151a22] px-6 py-5 lg:min-h-0">
      <div className="flex items-center justify-between gap-4">
        <select
          value={city.name}
          onChange={(e) => changeCity(e.target.value)}
          aria-label="Zgjidh qytetin"
          className="cursor-pointer bg-transparent text-base font-semibold text-white outline-none [&>option]:bg-[#151a22]"
        >
          {CITIES.map((c) => (
            <option key={c.name} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-3">
          <span className="text-4xl font-extrabold tracking-tight text-white">
            {weather ? `${weather.t}°C` : "—"}
          </span>
          <span className="text-3xl leading-none">{weather ? symbol(weather.code) : ""}</span>
        </div>
      </div>

      {sponsor && (
        <div ref={sponsorRef} className="mt-4 flex items-center gap-3 border-t border-white/10 pt-3 text-[11px] uppercase tracking-wider text-white/50">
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
