import type { Metadata } from "next";

import { DataNotice } from "@/components/data-notice";
import {
  TournamentExplorer,
  type ExplorerMatch,
  type TournamentStage,
} from "@/components/tournament-explorer";
import { historyMetadata } from "@/lib/history";
import { predictMatch } from "@/lib/predictor";
import {
  getWorldCupFeed,
  type FootballDataMatch,
} from "@/lib/providers/football-data";
import {
  availableMatchDates as snapshotDates,
  groups,
  matches as snapshotMatches,
  teamById,
  teamBySourceName,
  type Team,
} from "@/lib/world-cup-data";

export const metadata: Metadata = { title: "赛事全景" };
export const revalidate = 60;

const sourceNameAliases: Record<string, string> = {
  "Korea Republic": "South Korea",
  "United States of America": "United States",
  "Côte d’Ivoire": "Ivory Coast",
  "Côte d'Ivoire": "Ivory Coast",
  Türkiye: "Turkey",
  "Congo DR": "DR Congo",
};

function entropyScore(probabilities: number[]) {
  const total = probabilities.reduce((sum, probability) => sum + probability, 0) || 1;
  const normalized = probabilities.map((probability) => probability / total);
  const entropy = -normalized.reduce(
    (sum, probability) => probability > 0 ? sum + probability * Math.log(probability) : sum,
    0,
  );
  return (entropy / Math.log(normalized.length)) * 100;
}

function importanceScore(stage: TournamentStage, date: string) {
  if (stage === "final") return 100;
  if (stage === "quarterSemi") return 96;
  if (stage === "round16") return 92;
  if (stage === "round32") return 88;
  return date >= "2026-06-24" ? 82 : date >= "2026-06-19" ? 72 : 64;
}

function watchValue(
  home: Team,
  away: Team,
  probabilities: number[],
  stage: TournamentStage,
  date: string,
) {
  const importance = importanceScore(stage, date);
  const uncertainty = entropyScore(probabilities);
  const expectedAction = Math.min(100, (home.attack + away.attack) / 2);
  const styleContrast = Math.min(
    100,
    Math.abs(home.attack - away.defense) + Math.abs(away.attack - home.defense) + 35,
  );
  return Math.round(
    importance * 0.35 + uncertainty * 0.3 + expectedAction * 0.25 + styleContrast * 0.1,
  );
}

function shanghaiDate(value: string) {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(value));
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

function teamFromProvider(tla: string | null, name: string) {
  const byTla = tla ? teamById.get(tla.toLowerCase()) : undefined;
  return byTla ?? teamBySourceName.get(sourceNameAliases[name] ?? name);
}

function stageFromProvider(stage: string): TournamentStage {
  if (stage === "FINAL" || stage === "THIRD_PLACE") return "final";
  if (stage === "SEMI_FINALS" || stage === "QUARTER_FINALS") return "quarterSemi";
  if (stage === "LAST_16") return "round16";
  if (stage === "LAST_32") return "round32";
  return "group";
}

function stageLabel(stage: string) {
  const labels: Record<string, string> = {
    GROUP_STAGE: "小组赛",
    LAST_32: "三十二强",
    LAST_16: "十六强",
    QUARTER_FINALS: "八强",
    SEMI_FINALS: "四强",
    THIRD_PLACE: "季军赛",
    FINAL: "决赛",
  };
  return labels[stage] ?? "世界杯";
}

function providerStatus(status: string): ExplorerMatch["status"] {
  if (status === "FINISHED") return "finished";
  if (["IN_PLAY", "PAUSED", "HALFTIME", "LIVE"].includes(status)) return "live";
  return "scheduled";
}

function providerMatchView(match: FootballDataMatch): ExplorerMatch | null {
  const home = teamFromProvider(match.homeTla, match.homeName);
  const away = teamFromProvider(match.awayTla, match.awayName);
  if (!home || !away) return null;
  const date = shanghaiDate(match.utcDate);
  const prediction = predictMatch(home, away);
  const stage = stageFromProvider(match.stage);
  return {
    id: `fd-${match.id}`,
    date,
    city: match.venue ?? "场地待定",
    group: match.group?.replace("GROUP_", "") ?? "",
    home,
    away,
    homeWin: prediction.home,
    draw: prediction.draw,
    awayWin: prediction.away,
    watchValue: watchValue(home, away, [prediction.home, prediction.draw, prediction.away], stage, date),
    kickoff: match.utcDate,
    status: providerStatus(match.status),
    stageLabel: stageLabel(match.stage),
    score: match.homeScore !== null && match.awayScore !== null
      ? { home: match.homeScore, away: match.awayScore }
      : null,
  };
}

function snapshotMatchViews(today: string): ExplorerMatch[] {
  return snapshotMatches.map((match) => {
    const home = teamById.get(match.homeId)!;
    const away = teamById.get(match.awayId)!;
    const prediction = predictMatch(home, away);
    return {
      id: match.id,
      date: match.date,
      city: match.city,
      group: match.group,
      home,
      away,
      homeWin: prediction.home,
      draw: prediction.draw,
      awayWin: prediction.away,
      watchValue: watchValue(home, away, [prediction.home, prediction.draw, prediction.away], "group", match.date),
      kickoff: null,
      status: match.date < today ? "result-unavailable" : "snapshot",
      stageLabel: "小组赛",
      score: null,
    };
  });
}

function currentStageFromDate(date: string): TournamentStage {
  if (date <= "2026-06-27") return "group";
  if (date <= "2026-07-03") return "round32";
  if (date <= "2026-07-07") return "round16";
  if (date <= "2026-07-15") return "quarterSemi";
  return "final";
}

function currentStageFromFeed(matches: FootballDataMatch[], today: string) {
  const live = matches.find((match) => providerStatus(match.status) === "live");
  if (live) return stageFromProvider(live.stage);
  const upcoming = matches
    .filter((match) => shanghaiDate(match.utcDate) >= today && providerStatus(match.status) === "scheduled")
    .toSorted((a, b) => a.utcDate.localeCompare(b.utcDate))[0];
  return upcoming ? stageFromProvider(upcoming.stage) : currentStageFromDate(today);
}

function preferredDate(dates: string[], today: string) {
  if (dates.includes(today)) return today;
  return dates.find((date) => date > today) ?? dates.at(-1) ?? today;
}

export default async function SchedulePage() {
  const feed = await getWorldCupFeed("2026-06-11", "2026-07-20");
  const providerViews = feed.matches.map(providerMatchView).filter((match): match is ExplorerMatch => Boolean(match));
  const connected = feed.mode === "connected" && providerViews.length > 0;
  const today = shanghaiDate(new Date().toISOString());
  const matchViews = (connected ? providerViews : snapshotMatchViews(today)).toSorted(
    (a, b) => a.date.localeCompare(b.date) || (a.kickoff ?? "").localeCompare(b.kickoff ?? ""),
  );
  const dates = connected ? [...new Set(matchViews.map((match) => match.date))] : snapshotDates;
  const currentStage = connected
    ? currentStageFromFeed(feed.matches, today)
    : currentStageFromDate(today);

  return (
    <main className="page-stack interior-page schedule-page-v2">
      <DataNotice
        mode={connected ? "live" : "snapshot"}
        scheduleUpdatedAt={connected ? feed.fetchedAt : "2026-06-28"}
        historyUpdatedAt={historyMetadata.latestPlayedDate}
      />
      <header className="page-hero schedule-hero-v2">
        <div><span className="eyebrow">TOURNAMENT MAP · 104 MATCHES</span><h1>别只看下一场。<br />先看清整届杯赛。</h1></div>
        <p>从每日对阵到 12 个小组和淘汰赛阶段，把比赛时间、赛前预测与赛事路径放在同一张地图里。</p>
      </header>
      <TournamentExplorer
        matches={matchViews}
        groups={groups}
        dates={dates}
        initialDate={preferredDate(dates, today)}
        currentStage={currentStage}
      />
    </main>
  );
}
