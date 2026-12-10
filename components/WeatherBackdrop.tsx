/* Prapavija e animuar e kutise se motit – sipas motit real dhe dites/nates.
   Vetem CSS (pa librari), e lehte per telefonin; ndalet kur lexuesi ka zgjedhur "reduce motion". */

export type WeatherKind = "clear" | "cloudy" | "fog" | "rain" | "snow" | "storm";

export function weatherKind(code: number): WeatherKind {
  if (code <= 1) return "clear";
  if (code <= 3) return "cloudy";
  if (code === 45 || code === 48) return "fog";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if (code >= 95) return "storm";
  if (code >= 51) return "rain";
  return "cloudy";
}

const SKY: Record<WeatherKind, { day: string; night: string }> = {
  clear: { day: "linear-gradient(160deg,#1f6fc9 0%,#3f93e0 55%,#7fbcef 100%)", night: "linear-gradient(160deg,#070d22 0%,#121c3f 60%,#1f2b55 100%)" },
  cloudy: { day: "linear-gradient(160deg,#4f6479 0%,#71879b 60%,#93a5b5 100%)", night: "linear-gradient(160deg,#141a25 0%,#232c3a 60%,#313c4c 100%)" },
  fog: { day: "linear-gradient(160deg,#5f6a74 0%,#7f8a93 60%,#a0a8ae 100%)", night: "linear-gradient(160deg,#1b2026 0%,#2b3138 60%,#3a4148 100%)" },
  rain: { day: "linear-gradient(160deg,#34475b 0%,#4c5f72 60%,#627486 100%)", night: "linear-gradient(160deg,#0d131c 0%,#1a2330 60%,#263142 100%)" },
  snow: { day: "linear-gradient(160deg,#5d7896 0%,#7f98b2 60%,#a4b8cc 100%)", night: "linear-gradient(160deg,#141c2b 0%,#233046 60%,#33435e 100%)" },
  storm: { day: "linear-gradient(160deg,#1f2533 0%,#30384a 60%,#3f475b 100%)", night: "linear-gradient(160deg,#0a0d14 0%,#161b27 60%,#222939 100%)" },
};

// vlera "te rastesishme" por te qendrueshme (pa ndryshuar ne cdo render)
const r = (i: number, m: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return (x - Math.floor(x)) * m;
};

export default function WeatherBackdrop({ kind, isDay }: { kind: WeatherKind; isDay: boolean }) {
  return (
    <div className="tp-wx pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true" style={{ background: SKY[kind][isDay ? "day" : "night"] }}>
      {/* Dielli */}
      {kind === "clear" && isDay && (
        <span className="tp-wx-sun absolute -right-10 -top-12 h-44 w-44 rounded-full" />
      )}

      {/* Hena + yjet */}
      {!isDay && (kind === "clear" || kind === "cloudy") && (
        <>
          {Array.from({ length: 22 }).map((_, i) => (
            <span
              key={i}
              className="tp-wx-star absolute rounded-full"
              style={{ background: "#fff", left: `${r(i + 1, 100)}%`, top: `${r(i + 7, 70)}%`, width: 2, height: 2, animationDelay: `${r(i + 3, 4)}s` }}
            />
          ))}
          {kind === "clear" && <span className="tp-wx-moonglow absolute -right-8 -top-10 h-40 w-40 rounded-full" />}
        </>
      )}

      {/* Retë */}
      {(kind === "cloudy" || kind === "rain" || kind === "storm" || kind === "snow") &&
        [0, 1, 2].map((i) => (
          <span
            key={i}
            className="tp-wx-cloud absolute rounded-full"
            style={{
              top: `${8 + i * 18}%`,
              width: 140 + i * 40,
              height: 46 + i * 10,
              opacity: isDay ? 0.4 - i * 0.07 : 0.24 - i * 0.05,
              animationDuration: `${20 + i * 8}s`,
              animationDelay: `${-i * 12}s`,
            }}
          />
        ))}

      {/* Mjegulla */}
      {kind === "fog" &&
        [0, 1, 2].map((i) => (
          <span key={i} className="tp-wx-fog absolute -left-1/2 h-10 w-[200%]" style={{ top: `${25 + i * 22}%`, animationDuration: `${22 + i * 8}s`, animationDelay: `${-i * 6}s` }} />
        ))}

      {/* Shiu */}
      {(kind === "rain" || kind === "storm") &&
        Array.from({ length: 34 }).map((_, i) => (
          <span
            key={i}
            className="tp-wx-rain absolute top-0 w-px"
            style={{ left: `${r(i + 2, 100)}%`, height: 14 + r(i, 10), animationDuration: `${0.6 + r(i + 5, 0.5)}s`, animationDelay: `${-r(i + 9, 1.2)}s` }}
          />
        ))}

      {/* Bora */}
      {kind === "snow" &&
        Array.from({ length: 28 }).map((_, i) => {
          const size = 2 + r(i + 4, 3);
          return (
            <span
              key={i}
              className="tp-wx-snow absolute top-0 rounded-full"
              style={{ background: "#fff", left: `${r(i + 2, 100)}%`, width: size, height: size, animationDuration: `${5 + r(i + 5, 5)}s`, animationDelay: `${-r(i + 9, 8)}s` }}
            />
          );
        })}

      {/* Vetetima */}
      {kind === "storm" && <span className="tp-wx-flash absolute inset-0" style={{ background: "#fff" }} />}

      {/* Errësim i lehte qe teksti te lexohet gjithmone */}
      <span className="absolute inset-0" style={{ background: "linear-gradient(90deg,rgba(0,0,0,.28),rgba(0,0,0,.05) 70%)" }} />
    </div>
  );
}
