import { NextResponse } from "next/server";

/* Rezultatet dhe tabelat per Tempulli Sport (football-data.org, plan falas).
   Celesi vendoset ne Vercel si FOOTBALL_DATA_KEY. Pa celes: { disabled: true } dhe widget-i fshihet. */
export const revalidate = 120;

const API = "https://api.football-data.org/v4";
const LEAGUES: Record<string, string> = {
  CL: "Champions League",
  PL: "Premier League",
  PD: "La Liga",
  SA: "Serie A",
  BL1: "Bundesliga",
  FL1: "Ligue 1",
};

async function get(path: string, key: string) {
  const r = await fetch(`${API}${path}`, { headers: { "X-Auth-Token": key }, next: { revalidate: 120 }, signal: AbortSignal.timeout(8000) });
  if (!r.ok) {
    // mesazhi i football-data.org (p.sh. "Your API token is invalid.") – pa celesin
    const msg = await r.json().then((j) => j?.message || "").catch(() => "");
    throw new Error(`${r.status}${msg ? ` – ${String(msg).slice(0, 160)}` : ""}`);
  }
  return r.json();
}

type Team = { name?: string; shortName?: string; tla?: string; crest?: string };
const team = (t: Team) => ({ name: t.shortName || t.name || "", crest: t.crest || "" });

export async function GET(req: Request) {
  // .trim(): nese celesi eshte ngjitur me hapesire ose rresht te ri ne Vercel
  const raw = process.env.FOOTBALL_DATA_KEY || "";
  // token-i i football-data.org eshte 32 shenja (0-9, a-f): merret vetem ai, pa thonjeza/hapesira/tekst tjeter
  const key = raw.match(/[a-f0-9]{32}/i)?.[0] || raw.trim();
  if (!key) return NextResponse.json({ disabled: true });
  const url = new URL(req.url);
  const type = url.searchParams.get("type") || "matches";
  const league = (url.searchParams.get("league") || "PL").toUpperCase();
  const headers = { "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300" };

  try {
    if (type === "table") {
      if (!LEAGUES[league] || league === "CL") return NextResponse.json({ error: "liga" }, { status: 400 });
      const d = await get(`/competitions/${league}/standings`, key);
      const total = (d.standings || []).find((s: { type: string }) => s.type === "TOTAL") || d.standings?.[0];
      const rows = (total?.table || []).map((r: { position: number; team: Team; playedGames: number; won: number; draw: number; lost: number; goalDifference: number; points: number }) => ({
        pos: r.position, ...team(r.team), p: r.playedGames, w: r.won, d: r.draw, l: r.lost, gd: r.goalDifference, pts: r.points,
      }));
      return NextResponse.json({ league, name: LEAGUES[league], rows }, { headers });
    }
    // ndeshjet: dje, sot, neser (ora e Kosoves)
    const day = (n: number) => new Date(Date.now() + n * 864e5).toLocaleDateString("sv-SE", { timeZone: "Europe/Belgrade" });
    const d = await get(`/matches?competitions=${Object.keys(LEAGUES).join(",")}&dateFrom=${day(-1)}&dateTo=${day(1)}`, key);
    const matches = (d.matches || []).map((m: { id: number; utcDate: string; status: string; competition: { code: string }; homeTeam: Team; awayTeam: Team; score: { fullTime: { home: number | null; away: number | null } } }) => ({
      id: m.id, date: m.utcDate, status: m.status, league: m.competition?.code, home: team(m.homeTeam), away: team(m.awayTeam), hs: m.score?.fullTime?.home, as: m.score?.fullTime?.away,
    }));
    return NextResponse.json({ matches, leagues: LEAGUES }, { headers });
  } catch (e) {
    // statusi i football-data.org (p.sh. 400/403 = celes i gabuar, 429 = shume kerkesa) – pa e treguar celesin
    const status = e instanceof Error ? e.message : "";
    return NextResponse.json({ error: "burimi", status }, { status: 502 });
  }
}
