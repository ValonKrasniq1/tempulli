export type Crossing = {
  id: number;
  name: string;
  route: string;
  maps_query: string;
  wait_level: number | null;
  note: string | null;
  sort_order: number;
  updated_at: string | null;
  camera_url?: string | null;
  camera_source?: string | null;
};

export const WAIT_LEVELS: { level: number; label: string; color: string }[] = [
  { level: 0, label: "Pa pritje", color: "#16a34a" },
  { level: 1, label: "Deri 30 min", color: "#65a30d" },
  { level: 2, label: "30–60 min", color: "#d97706" },
  { level: 3, label: "1–2 orë", color: "#ea580c" },
  { level: 4, label: "Mbi 2 orë", color: "#dc2626" },
];

export const waitOf = (l: number | null) => WAIT_LEVELS.find((w) => w.level === l) || null;

export const mapsUrl = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
