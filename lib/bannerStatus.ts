/* Statusi i nje baneri – i njejti kudo ne admin. */

export type BannerLike = {
  is_active: boolean;
  start_date: string | null;
  end_date: string | null;
};

export type BannerStatusKey = "active" | "scheduled" | "expired" | "off";

export type BannerStatus = {
  key: BannerStatusKey;
  label: string;
  dot: string;
  badge: string;
  /** Teksti i shkurter per kohen: "Skadon pas 2 ditesh", "Fillon me 12.12" ... */
  timing: string | null;
  /** true kur skadon brenda 3 diteve */
  expiringSoon: boolean;
  daysLeft: number | null;
};

const DAY = 86_400_000;

function fmt(date: Date) {
  return new Intl.DateTimeFormat("sq-AL", { day: "2-digit", month: "2-digit", year: "numeric" }).format(date);
}

function plural(n: number) {
  return n === 1 ? "1 ditë" : `${n} ditësh`;
}

export function getBannerStatus(banner: BannerLike, now = new Date()): BannerStatus {
  const start = banner.start_date ? new Date(banner.start_date) : null;
  const end = banner.end_date ? new Date(banner.end_date) : null;

  if (end && end <= now) {
    return {
      key: "expired",
      label: "Skaduar",
      dot: "bg-gray-400",
      badge: "bg-gray-100 text-gray-600 ring-gray-200",
      timing: `Skadoi më ${fmt(end)}`,
      expiringSoon: false,
      daysLeft: 0,
    };
  }

  if (!banner.is_active) {
    return {
      key: "off",
      label: "I fikur",
      dot: "bg-gray-700",
      badge: "bg-gray-800 text-white ring-gray-800",
      timing: end ? `Afati deri më ${fmt(end)}` : null,
      expiringSoon: false,
      daysLeft: end ? Math.ceil((end.getTime() - now.getTime()) / DAY) : null,
    };
  }

  if (start && start > now) {
    const days = Math.ceil((start.getTime() - now.getTime()) / DAY);
    return {
      key: "scheduled",
      label: "I planifikuar",
      dot: "bg-blue-500",
      badge: "bg-blue-50 text-blue-700 ring-blue-200",
      timing: `Fillon pas ${plural(days)} (${fmt(start)})`,
      expiringSoon: false,
      daysLeft: end ? Math.ceil((end.getTime() - now.getTime()) / DAY) : null,
    };
  }

  const daysLeft = end ? Math.ceil((end.getTime() - now.getTime()) / DAY) : null;
  const soon = daysLeft !== null && daysLeft <= 3;

  return {
    key: "active",
    label: "Aktiv",
    dot: "bg-green-500",
    badge: soon ? "bg-amber-50 text-amber-800 ring-amber-300" : "bg-green-50 text-green-700 ring-green-200",
    timing: end ? (soon ? `⚠ Skadon pas ${plural(daysLeft!)}` : `Aktiv deri më ${fmt(end)}`) : "Pa afat",
    expiringSoon: soon,
    daysLeft,
  };
}

export function formatNumber(n: number) {
  return new Intl.NumberFormat("sq-AL").format(n);
}

export function ctr(clicks: number, impressions: number) {
  if (!impressions) return "0%";
  return `${((clicks / impressions) * 100).toFixed(2).replace(".", ",")}%`;
}
