const apiKey = process.env.FOOTBALL_DATA_API_KEY;

if (!apiKey) {
  console.error(
    "Missing FOOTBALL_DATA_API_KEY. Copy .env.example to .env.local and provide a server-side token.",
  );
  process.exit(1);
}

const url = new URL("https://api.football-data.org/v4/competitions/WC/matches");
url.searchParams.set("dateFrom", "2026-06-28");
url.searchParams.set("dateTo", "2026-07-04");

const response = await fetch(url, {
  headers: { "X-Auth-Token": apiKey },
});

if (!response.ok) {
  console.error(`football-data.org probe failed: ${response.status}`);
  console.error(await response.text());
  process.exit(1);
}

const payload = await response.json();
const summary = {
  competition: payload.competition?.name,
  count: payload.count,
  sample: payload.matches?.slice(0, 3).map((match) => ({
    id: match.id,
    utcDate: match.utcDate,
    status: match.status,
    stage: match.stage,
    home: match.homeTeam?.name,
    away: match.awayTeam?.name,
  })),
};

console.log(JSON.stringify(summary, null, 2));
