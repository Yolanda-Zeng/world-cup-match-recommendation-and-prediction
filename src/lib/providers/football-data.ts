import "server-only";

export type FootballDataMatch = {
  id: number;
  utcDate: string;
  status: string;
  stage: string;
  group: string | null;
  venue: string | null;
  lastUpdated: string | null;
  homeTla: string | null;
  awayTla: string | null;
  homeName: string;
  awayName: string;
  homeScore: number | null;
  awayScore: number | null;
};

export type TournamentFeed = {
  mode: "connected" | "snapshot";
  provider: "football-data.org" | "local-snapshot";
  fetchedAt: string;
  matches: FootballDataMatch[];
};

type FootballDataResponse = {
  matches?: Array<{
    id: number;
    utcDate: string;
    status: string;
    stage: string;
    group: string | null;
    venue?: string | null;
    lastUpdated?: string | null;
    homeTeam: { name: string; tla?: string | null };
    awayTeam: { name: string; tla?: string | null };
    score?: { fullTime?: { home: number | null; away: number | null } };
  }>;
};

const API_ROOT = "https://api.football-data.org/v4";

export async function getWorldCupFeed(dateFrom: string, dateTo: string): Promise<TournamentFeed> {
  const fetchedAt = new Date().toISOString();
  const apiKey = process.env.FOOTBALL_DATA_API_KEY;

  if (!apiKey) {
    return { mode: "snapshot", provider: "local-snapshot", fetchedAt, matches: [] };
  }

  const url = new URL(`${API_ROOT}/competitions/WC/matches`);
  url.searchParams.set("dateFrom", dateFrom);
  url.searchParams.set("dateTo", dateTo);

  try {
    const response = await fetch(url, {
      headers: { "X-Auth-Token": apiKey },
      next: { revalidate: 60 },
    });

    if (!response.ok) {
      return { mode: "snapshot", provider: "local-snapshot", fetchedAt, matches: [] };
    }

    const payload = (await response.json()) as FootballDataResponse;
    const matches = (payload.matches ?? []).map((match) => ({
      id: match.id,
      utcDate: match.utcDate,
      status: match.status,
      stage: match.stage,
      group: match.group,
      venue: match.venue ?? null,
      lastUpdated: match.lastUpdated ?? null,
      homeTla: match.homeTeam.tla ?? null,
      awayTla: match.awayTeam.tla ?? null,
      homeName: match.homeTeam.name,
      awayName: match.awayTeam.name,
      homeScore: match.score?.fullTime?.home ?? null,
      awayScore: match.score?.fullTime?.away ?? null,
    }));

    return matches.length
      ? { mode: "connected", provider: "football-data.org", fetchedAt, matches }
      : { mode: "snapshot", provider: "local-snapshot", fetchedAt, matches: [] };
  } catch {
    return { mode: "snapshot", provider: "local-snapshot", fetchedAt, matches: [] };
  }
}
