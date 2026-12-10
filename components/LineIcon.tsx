/* Ikona te holla me vije (si ikonat e kategorive ne kuti). Zevendesojne emoji-t ne gjithe faqen. */
const P: Record<string, string[]> = {
  pin: ["M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21Z", "M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z"],
  clock: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z", "M12 7.5V12l3 2"],
  plane: ["M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2Z"],
  calendar: ["M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2v-12Z", "M4.5 10h15M8.5 3v3M15.5 3v3"],
  phone: ["M5 4h3.5l1.7 4.3-2.2 1.4a11 11 0 0 0 6.3 6.3l1.4-2.2L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5A16 16 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4Z"],
  mail: ["M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5v-11Z", "m4 7 8 6 8-6"],
  smartphone: ["M7 4a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V4Z", "M11 18.5h2"],
  bell: ["M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16Z", "M10 20.5a2 2 0 0 0 4 0"],
  cart: ["M3 4h2l2.2 10.5a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L20.5 8H6", "M9.5 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2ZM17 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"],
  bag: ["M5 8h14l-1 12.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 20.5L5 8Z", "M9 8V6.5a3 3 0 0 1 6 0V8"],
  cloud: ["M7 18.5a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.6 1.5 4 4 0 0 1-.5 7.5H7Z"],
  sun: ["M12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Z", "M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"],
  "cloud-sun": ["M12 3v1.5M5.6 5.6l1 1M3 12h1.5M17.4 5.6l-1 1", "M8.5 11a4 4 0 0 1 7.6-1.3", "M9 20a3.5 3.5 0 0 1-.4-7 5 5 0 0 1 9.7 1.2A3 3 0 0 1 18 20H9Z"],
  moon: ["M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"],
  rain: ["M7 15a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.6 1.5 4 4 0 0 1-.5 7.5", "M8 18l-1 3M12 18l-1 3M16 18l-1 3"],
  snow: ["M7 14a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.6 1.5 4 4 0 0 1-.5 7.5", "M8 17.5h.01M12 17.5h.01M16 17.5h.01M10 20.5h.01M14 20.5h.01"],
  fog: ["M7 12a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.6 1.5 4 4 0 0 1-.5 7.5", "M4 16h16M6 20h12"],
  storm: ["M7 15a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.6 1.5 4 4 0 0 1-.5 7.5", "m13 13-3 4.5h4L11 22"],
  zap: ["M13 2 4 14h7l-1 8 9-12h-7l1-8Z"],
  palette: ["M12 21a9 9 0 1 1 9-9c0 2-1.5 3-3.5 3H16a2 2 0 0 0-1.5 3.3c.4.5.5 1 .3 1.5-.3.7-1.4 1.2-2.8 1.2Z", "M7.5 11.5h.01M10 7.5h.01M14.5 7.5h.01"],
  star: ["m12 3 2.7 5.6 6.1.8-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.8L12 3Z"],
  camera: ["M4 8.5A1.5 1.5 0 0 1 5.5 7H8l1.5-2h5L16 7h2.5A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5v-9Z", "M12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"],
  link: ["M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1", "M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"],
  film: ["M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-13Z", "M8 4v16M16 4v16M4 9h4M4 15h4M16 9h4M16 15h4"],
  laptop: ["M5 5.5A1.5 1.5 0 0 1 6.5 4h11A1.5 1.5 0 0 1 19 5.5V15H5V5.5Z", "M2.5 18.5h19L20 15H4l-1.5 3.5Z"],
  monitor: ["M3.5 5.5A1.5 1.5 0 0 1 5 4h14a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 19 16H5a1.5 1.5 0 0 1-1.5-1.5v-9Z", "M9 20h6M12 16v4"],
  wrench: ["M14.5 6.5a4 4 0 0 0 5 5l-8.8 8.8a2.1 2.1 0 0 1-3-3l8.8-8.8a4 4 0 0 0-2-2Z", "M14.5 6.5 17 4l3 3-2.5 2.5"],
  alert: ["M12 4 2.8 19.5h18.4L12 4Z", "M12 10v4M12 17h.01"],
  image: ["M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-13Z", "m4 16 4.5-4.5 4 4 2.5-2.5L20 18", "M15 9.5h.01"],
  car: ["M5 16.5V12l2-5h10l2 5v4.5", "M3.5 16.5h17M5 12h14", "M7.5 19.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM16.5 19.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"],
  search: ["M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z", "m20 20-4-4"],
  mic: ["M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0V6Z", "M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"],
  news: ["M5 4.5h11.5v15H6.5A2 2 0 0 1 4.5 17.5V5a.5.5 0 0 1 .5-.5Z", "M16.5 8.5h3v9a2 2 0 0 1-2 2h-1", "M8 8.5h5M8 12h5M8 15.5h3"],
  megaphone: ["M4 10v4a1 1 0 0 0 1 1h2l8 4.5V4.5L7 9H5a1 1 0 0 0-1 1Z", "M18.5 9.5a3.5 3.5 0 0 1 0 5M7.5 15l1 4.5h2.5L10 15.8"],
  contrast: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z", "M12 3v18a9 9 0 0 0 0-18Z"],
  briefcase: ["M3.5 8.5A1.5 1.5 0 0 1 5 7h14a1.5 1.5 0 0 1 1.5 1.5v10A1.5 1.5 0 0 1 19 20H5a1.5 1.5 0 0 1-1.5-1.5v-10Z", "M8.5 7V5.5A1.5 1.5 0 0 1 10 4h4a1.5 1.5 0 0 1 1.5 1.5V7M3.5 12.5h17"],
  flame: ["M12 21c3.6 0 6-2.4 6-6 0-4-3-6-4-9-1.5 1.5-2 3-2 4.5C10.5 9 9.5 8 9 7c-2 2-3 4.5-3 7 0 3.8 2.4 7 6 7Z"],
  hourglass: ["M6.5 3h11M6.5 21h11", "M7.5 3v3.5L12 12l-4.5 5.5V21M16.5 3v3.5L12 12l4.5 5.5V21"],
  map: ["M9 4.5 3.5 6.5v13L9 17.5l6 2 5.5-2v-13L15 6.5l-6-2Z", "M9 4.5v13M15 6.5v13"],
  edit: ["M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z", "m13.5 6.5 4 4"],
  chart: ["M4 20h16", "M7 16v-5M12 16V6M17 16v-8"],
  bookmark: ["M6.5 3.5h11V21L12 17l-5.5 4V3.5Z"],
  sliders: ["M4 7h10M18 7h2M4 17h4M12 17h8", "M16 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM10 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"],
  bulb: ["M9 18h6M10 21h4", "M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z"],
  file: ["M6 3.5h8l4.5 4.5v12.5H6V3.5Z", "M14 3.5V8h4.5M9 12.5h6M9 16h6"],
  sparkles: ["M11 3.5 12.6 8 17 9.5l-4.4 1.6L11 15.5l-1.6-4.4L5 9.5 9.4 8 11 3.5Z", "M18 14.5l.8 2.2 2.2.8-2.2.8L18 20.5l-.8-2.2-2.2-.8 2.2-.8.8-2.2Z"],
  signal: ["M5 19a10 10 0 0 1 0-14M19 5a10 10 0 0 1 0 14M8.5 15.5a5 5 0 0 1 0-7M15.5 8.5a5 5 0 0 1 0 7", "M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"],
  thumb: ["M7 10.5v10H4.5v-10H7Z", "M7 10.5 11 3c1.5 0 2.5 1 2.5 2.5V9h5a2 2 0 0 1 2 2.3l-1.2 7.2a2 2 0 0 1-2 1.7H7"],
  inbox: ["M3.5 13.5 6 5h12l2.5 8.5v5A1.5 1.5 0 0 1 19 20H5a1.5 1.5 0 0 1-1.5-1.5v-5Z", "M3.5 13.5H8l1.5 2.5h5l1.5-2.5h4.5"],
  eye: ["M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z", "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"],
  rocket: ["M5 15c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1 0-2.9a2.2 2.2 0 0 0-3 0Z", "M12 15.5 8.5 12a17 17 0 0 1 2-4A12.8 12.8 0 0 1 21 3c0 2.7-.8 7.5-6 11a17 17 0 0 1-3 1.5Z", "M8.5 12H4s.5-3 2-4c1.6-1.1 5 0 5 0M12 15.5V20s3-.5 4-2c1.1-1.6 0-5 0-5"],
  settings: ["M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z", "M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-2.7-1.1l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 3.6 14H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.1-2.7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.6 1.6 0 0 0 9.7 3.6V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 2.7 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0 1.1 2.7H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1Z"],
  battery: ["M3.5 8.5A1.5 1.5 0 0 1 5 7h12a1.5 1.5 0 0 1 1.5 1.5v7A1.5 1.5 0 0 1 17 17H5a1.5 1.5 0 0 1-1.5-1.5v-7Z", "M21 10.5v3M7 10v4M10.5 10v4"],
  home: ["M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19v-8.5Z", "M9.5 20.5V14h5v6.5"],
  tag: ["M3.5 12.5V4.5a1 1 0 0 1 1-1h8l8 8-9 9-8-8Z", "M8 8h.01"],
  info: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z", "M12 11v5M12 8h.01"],
  live: ["M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z", "M6.3 6.3a8 8 0 0 0 0 11.4M17.7 6.3a8 8 0 0 1 0 11.4"],
  dot: ["M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"],
};

export type LineIconName = keyof typeof P;

export default function LineIcon({ name, size = "1.1em", className = "" }: { name: LineIconName; size?: number | string; className?: string }) {
  const paths = P[name] || P.dot;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`inline-block shrink-0 align-[-0.15em] ${className}`}>
      {paths.map((d) => <path key={d} d={d} />)}
    </svg>
  );
}

/* Emoji → ikone (per tekstet qe vijne si string, p.sh. menyja e adminit, moti) */
export const EMOJI_ICON: Record<string, LineIconName> = {
  "📍": "pin", "🕒": "clock", "🕗": "clock", "⏰": "clock", "✈️": "plane", "✈": "plane", "📅": "calendar", "🗓️": "calendar", "📞": "phone", "☎️": "phone",
  "✉️": "mail", "📧": "mail", "📱": "smartphone", "📲": "smartphone", "📟": "smartphone", "🔔": "bell", "🛒": "cart", "🛍️": "bag", "🛍": "bag",
  "☁️": "cloud", "☁": "cloud", "⛅": "cloud-sun", "🌤️": "cloud-sun", "☀️": "sun", "☀": "sun", "🌙": "moon", "☾": "moon", "🌧️": "rain", "🌦️": "rain",
  "❄️": "snow", "🌨️": "snow", "🌫️": "fog", "⛈️": "storm", "⚡": "zap", "🎨": "palette", "⭐": "star", "📷": "camera", "📸": "camera", "🔗": "link",
  "🎬": "film", "🎥": "film", "💻": "laptop", "🖥️": "monitor", "🖥": "monitor", "🔧": "wrench", "🛠": "wrench", "🛠️": "wrench", "⚠️": "alert", "⚠": "alert",
  "🖼": "image", "🖼️": "image", "🚗": "car", "🚙": "car", "🔎": "search", "🔍": "search", "🎙️": "mic", "🎙": "mic", "📰": "news", "📢": "megaphone", "📣": "megaphone",
  "🌓": "contrast", "💼": "briefcase", "🔥": "flame", "⏳": "hourglass", "🗺️": "map", "📝": "edit", "✏️": "edit", "📊": "chart", "📈": "chart", "🔖": "bookmark",
  "🎛": "sliders", "🎛️": "sliders", "💡": "bulb", "📄": "file", "✨": "sparkles", "📡": "signal", "👍": "thumb", "📥": "inbox", "👁": "eye", "👁️": "eye",
  "🚀": "rocket", "⚙️": "settings", "🔋": "battery", "🏠": "home", "🏷️": "tag", "🏷": "tag", "ℹ️": "info", "🔴": "live", "🟢": "dot", "◐": "contrast",
};

/* Teksti me emoji ne fillim ("🔖 Lajmet e ruajtura") → ikone + tekst */
export function EmojiText({ text, size = "1.1em", className = "" }: { text: string; size?: number | string; className?: string }) {
  const m = text.match(/^(\S+)\s+([\s\S]*)$/);
  const icon = EMOJI_ICON[text.trim()] || (m && EMOJI_ICON[m[1]]);
  if (!icon) return <>{text}</>;
  if (EMOJI_ICON[text.trim()]) return <LineIcon name={icon} size={size} className={className} />;
  return (
    <span className="inline-flex items-center gap-1.5">
      <LineIcon name={icon} size={size} className={className} />
      {m![2]}
    </span>
  );
}
