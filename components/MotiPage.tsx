"use client";
/* Faqja /moti: tani, 24 orët e ardhshme dhe 7 ditët – për qytetet e Kosovës, Luginës dhe rajonit (open-meteo, falas). */
import { useEffect, useState } from "react";
import { CITIES, describe, type City } from "./WeatherWidget";
import { EmojiText } from "./LineIcon";
import { useActiveBanner, safeBannerLink } from "../lib/useActiveBanner";
import { trackAdEvent, useViewableImpression } from "../lib/adTracking";

type Data = {
  current: { temperature_2m: number; apparent_temperature: number; relative_humidity_2m: number; wind_speed_10m: number; weather_code: number; is_day: number; precipitation: number };
  hourly: { time: string[]; temperature_2m: number[]; weather_code: number[]; precipitation_probability: number[]; is_day: number[] };
  daily: { time: string[]; temperature_2m_max: number[]; temperature_2m_min: number[]; weather_code: number[]; precipitation_probability_max: number[]; sunrise: string[]; sunset: string[]; uv_index_max: number[] };
};

const DITET = ["E diel", "E hënë", "E martë", "E mërkurë", "E enjte", "E premte", "E shtunë"];
const r = (n: number) => Math.round(n);

export default function MotiPage() {
  const [city, setCity] = useState<City>(CITIES[0]);
  const [data, setData] = useState<Data | null>(null);
  const [err, setErr] = useState(false);
  const [nowMs] = useState(() => Date.now());
  const sponsor = useActiveBanner("weather-sponsor", false);
  const sponsorRef = useViewableImpression(sponsor?.id);
  const sponsorLink = safeBannerLink(sponsor?.link_url);

  // qyteti nga adresa: /moti?qyteti=Prizren
  useEffect(() => {
    queueMicrotask(() => {
      const q = new URLSearchParams(window.location.search).get("qyteti");
      const c = q && CITIES.find((x) => x.name.toLowerCase() === q.toLowerCase());
      if (c) setCity(c);
    });
  }, []);

  useEffect(() => {
    let alive = true;
    const u = new URL("https://api.open-meteo.com/v1/forecast");
    u.searchParams.set("latitude", String(city.latitude));
    u.searchParams.set("longitude", String(city.longitude));
    u.searchParams.set("timezone", city.timezone);
    u.searchParams.set("current", "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day,precipitation");
    u.searchParams.set("hourly", "temperature_2m,weather_code,precipitation_probability,is_day");
    u.searchParams.set("daily", "temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max,sunrise,sunset,uv_index_max");
    u.searchParams.set("forecast_days", "7");
    fetch(u)
      .then((res) => res.json())
      .then((d: Data) => {
        if (!alive) return;
        if (d?.current) {
          setData(d);
          setErr(false);
        } else setErr(true);
      })
      .catch(() => alive && setErr(true));
    return () => {
      alive = false;
    };
  }, [city]);

  function pick(c: City) {
    setCity(c);
    try {
      history.replaceState(null, "", `/moti?qyteti=${encodeURIComponent(c.name)}`);
    } catch {}
  }

  // 24 oret e ardhshme nga ora aktuale
  let hours: { t: string; temp: number; code: number; p: number; day: boolean }[] = [];
  if (data) {
    const start = Math.max(0, data.hourly.time.findIndex((t) => Date.parse(t) >= nowMs - 3600e3));
    hours = data.hourly.time.slice(start, start + 24).map((t, i) => ({
      t: t.slice(11, 16),
      temp: r(data.hourly.temperature_2m[start + i]),
      code: data.hourly.weather_code[start + i],
      p: data.hourly.precipitation_probability[start + i] ?? 0,
      day: data.hourly.is_day[start + i] === 1,
    }));
  }
  const cur = data?.current;
  const now = cur ? describe(cur.weather_code, cur.is_day === 1) : null;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f04b68]">Shërbime</p>
      <h1 className="mt-2 text-3xl font-black sm:text-4xl">Moti në {city.name}</h1>

      {/* Qytetet */}
      <div className="mt-5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        {CITIES.map((c) => (
          <button key={c.name} type="button" onClick={() => pick(c)} className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-bold transition ${c.name === city.name ? "border-[#D41C3D] bg-[#D41C3D] text-white" : "border-white/15 text-white/75 hover:border-white/40"}`}>
            {c.name}
          </button>
        ))}
      </div>

      {err && <p className="tp-box mt-6 rounded-2xl p-5 text-sm">Parashikimi s’u ngarkua. Provo përsëri pas pak.</p>}

      {/* Tani */}
      <section className="mt-6 overflow-hidden rounded-3xl p-6 sm:p-8" style={{ background: "#1b2433", color: "#fff" }}>
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="text-sm font-semibold text-white/70">Tani</p>
            <p data-speakable className="mt-1 text-6xl font-black tracking-tight sm:text-7xl">{cur ? `${r(cur.temperature_2m)}°C` : "—"}</p>
            {cur && now && <p className="mt-2 text-lg font-semibold text-white/85">{now.text} · Ndjehet si {r(cur.apparent_temperature)}°</p>}
          </div>
          <span className="text-7xl leading-none" aria-hidden="true">{now ? <EmojiText text={now.icon} size="1em" /> : ""}</span>
        </div>
        {cur && data && (
          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-white/15 pt-5 text-sm sm:grid-cols-4">
            <div><p className="text-white/60">Lagështia</p><p className="text-lg font-extrabold">{cur.relative_humidity_2m}%</p></div>
            <div><p className="text-white/60">Era</p><p className="text-lg font-extrabold">{r(cur.wind_speed_10m)} km/h</p></div>
            <div><p className="text-white/60">Lindja / perëndimi</p><p className="text-lg font-extrabold">{data.daily.sunrise[0]?.slice(11, 16)} · {data.daily.sunset[0]?.slice(11, 16)}</p></div>
            <div><p className="text-white/60">UV sot</p><p className="text-lg font-extrabold">{r(data.daily.uv_index_max[0] ?? 0)}</p></div>
          </div>
        )}
        {sponsor && (
          <div ref={sponsorRef} className="mt-5 flex items-center gap-3 border-t border-white/15 pt-4 text-[11px] uppercase tracking-wider text-white/70">
            <span>Moti mbështetet nga</span>
            {sponsorLink ? (
              <a href={sponsorLink} target="_blank" rel="noopener noreferrer sponsored" onClick={() => trackAdEvent(sponsor.id, "click")}>
                {sponsor.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={sponsor.image_url} alt={sponsor.title} className="h-7 w-auto max-w-[140px] object-contain" />
                ) : (
                  <b className="normal-case text-white">{sponsor.title}</b>
                )}
              </a>
            ) : sponsor.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={sponsor.image_url} alt={sponsor.title} className="h-7 w-auto max-w-[140px] object-contain" />
            ) : (
              <b className="normal-case text-white">{sponsor.title}</b>
            )}
          </div>
        )}
      </section>

      {/* 24 oret */}
      {hours.length > 0 && (
        <section className="mt-8">
          <h2 className="text-xl font-extrabold">24 orët e ardhshme</h2>
          <div className="tp-box mt-3 flex gap-1 overflow-x-auto rounded-2xl p-3 [scrollbar-width:thin]">
            {hours.map((h, i) => (
              <div key={i} className="flex w-16 shrink-0 flex-col items-center gap-1.5 rounded-xl py-2 text-center">
                <span className="tp-box-text text-xs font-semibold">{i === 0 ? "Tani" : h.t}</span>
                <span className="text-2xl leading-none"><EmojiText text={describe(h.code, h.day).icon} size="1em" /></span>
                <span className="tp-box-title font-extrabold">{h.temp}°</span>
                <span className={`text-[11px] font-bold ${h.p >= 40 ? "text-sky-400" : "tp-box-text"}`}>{h.p}%</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 7 ditet */}
      {data && (
        <section className="mt-8">
          <h2 className="text-xl font-extrabold">Parashikimi 7 ditë</h2>
          <div className="tp-box mt-3 rounded-2xl">
            {data.daily.time.map((d, i) => {
              const day = describe(data.daily.weather_code[i], true);
              return (
                <div key={d} className="flex items-center gap-3 border-b border-white/10 px-4 py-3 last:border-b-0">
                  <span className="tp-box-title w-24 shrink-0 font-bold">{i === 0 ? "Sot" : i === 1 ? "Nesër" : DITET[new Date(`${d}T12:00:00`).getDay()]}</span>
                  <span className="text-2xl leading-none"><EmojiText text={day.icon} size="1em" /></span>
                  <span className="tp-box-text hidden min-w-0 flex-1 truncate text-sm sm:block">{day.text}</span>
                  <span className={`ml-auto w-12 text-right text-xs font-bold sm:ml-0 ${data.daily.precipitation_probability_max[i] >= 40 ? "text-sky-400" : "tp-box-text"}`}>{data.daily.precipitation_probability_max[i] ?? 0}%</span>
                  <span className="tp-box-title w-20 text-right font-extrabold tabular-nums">{r(data.daily.temperature_2m_max[i])}° <span className="tp-box-text font-semibold">{r(data.daily.temperature_2m_min[i])}°</span></span>
                </div>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-white/40">Përqindja = gjasat për reshje. Burimi i të dhënave: Open-Meteo.</p>
        </section>
      )}
    </main>
  );
}
