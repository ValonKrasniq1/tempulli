/* Koha e leximit: ~200 fjale ne minute */
export function readingMinutes(text: string | null | undefined) {
  const words = (text || "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
