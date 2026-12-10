/* Pritjet zyrtare ne pikat kufitare te Kosoves, nga faqja e MPB (mpb.rks-gov.net).
   Lexohet ne server dhe ruhet 1 minute. Nese faqja ndryshon ose s'hapet, kthen null. */

export type MpbRow = { name: string; carIn: string; carOut: string; carQIn: string; carQOut: string; truckIn: string; truckOut: string };

const clean = (s: string) =>
  s
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\s+/g, " ")
    .trim();

export async function getMpbBorder(): Promise<{ rows: MpbRow[]; updated: string | null } | null> {
  try {
    const res = await fetch("https://mpb.rks-gov.net/", {
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0 Safari/537.36 Tempulli/1.0" },
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const html = await res.text();
    const start = html.search(/FLUKSI\s+N[ËE]\s+PIKAT/i);
    if (start < 0) return null;
    const end = html.indexOf("</table>", start);
    const table = html.slice(start, end > 0 ? end : start + 60000);
    const rows: MpbRow[] = [];
    for (const tr of table.match(/<tr[\s\S]*?<\/tr>/gi) || []) {
      const cells = [...tr.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((m) => clean(m[1]));
      if (cells.length < 9 || !cells[0] || /pikat|automjete|hyrje/i.test(cells[0])) continue;
      rows.push({ name: cells[0], carIn: cells[1], carOut: cells[2], carQIn: cells[3], carQOut: cells[4], truckIn: cells[5], truckOut: cells[6] });
    }
    const upd = html.slice(start, start + 80000).match(/P[ëe]rdit[ëe]suar:?\s*([0-9./]+\s+[0-9:]+)/i)?.[1] || null;
    return rows.length ? { rows, updated: upd } : null;
  } catch {
    return null;
  }
}
