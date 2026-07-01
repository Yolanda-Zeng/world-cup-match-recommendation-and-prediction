import "server-only";

import { matches, sources, stories, teams } from "@/lib/demo-data";
import type { MatchView, SourceRef, Team } from "@/lib/domain";
import { createPrediction, createWatchScore } from "@/lib/model";

function requiredTeam(teamId: string): Team {
  const team = teams.find((candidate) => candidate.id === teamId);
  if (!team) throw new Error(`Unknown team: ${teamId}`);
  return team;
}

function relatedSources(sourceIds: string[]): SourceRef[] {
  return sources.filter((source) => sourceIds.includes(source.id));
}

export function getMatches(): MatchView[] {
  return matches.map((match) => {
    const homeTeam = requiredTeam(match.homeTeamId);
    const awayTeam = requiredTeam(match.awayTeamId);
    const matchStories = stories.filter((story) => match.storyIds.includes(story.id));
    const allSourceIds = new Set([
      ...match.sourceIds,
      ...homeTeam.sourceIds,
      ...awayTeam.sourceIds,
      ...matchStories.flatMap((story) => story.sourceIds),
    ]);
    const prediction = createPrediction(homeTeam, awayTeam);

    return {
      ...match,
      homeTeam,
      awayTeam,
      stories: matchStories,
      sources: relatedSources([...allSourceIds]),
      prediction,
      watchScore: createWatchScore(match, homeTeam, awayTeam, prediction),
    };
  });
}

export function getFeaturedMatch() {
  return [...getMatches()].sort((a, b) => b.watchScore.total - a.watchScore.total)[0];
}

export function getMatch(matchId: string) {
  return getMatches().find((match) => match.id === matchId);
}

export function getTeams() {
  return teams;
}

export function getTeam(teamId: string) {
  return teams.find((team) => team.id === teamId);
}
