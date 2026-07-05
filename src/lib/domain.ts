export type DataQuality = "verified" | "partial" | "prototype";

export type SourceGrade = "A" | "B" | "C";

export type StoryType =
  | "恩怨局"
  | "老熟人"
  | "主帅前传"
  | "纪录将破"
  | "冷知识"
  | "城市彩蛋"
  | "伪球迷速成";

export interface SourceRef {
  id: string;
  title: string;
  publisher: string;
  url: string;
  grade: SourceGrade;
  accessedAt: string;
}

export interface TacticalProfile {
  attack: number;
  defense: number;
  pressing: number;
  transition: number;
  setPiece: number;
  possession: number;
}

export interface Team {
  id: string;
  name: string;
  shortName: string;
  code: string;
  flag: string;
  coach: string;
  primary: string;
  secondary: string;
  elo: number;
  form: Array<"W" | "D" | "L">;
  profile: TacticalProfile;
  summary: string;
  sourceIds: string[];
}

export interface Story {
  id: string;
  type: StoryType;
  headline: string;
  summary: string;
  sourceIds: string[];
  verifiedAt: string;
  spoilerLevel: "none" | "historical" | "current";
}

export interface MatchSeed {
  id: string;
  homeTeamId: string;
  awayTeamId: string;
  kickoff: string;
  stage: string;
  venue: string;
  city: string;
  status: "scheduled" | "live" | "finished";
  importance: number;
  dataQuality: DataQuality;
  sourceIds: string[];
  storyIds: string[];
}

export interface ScorelineProbability {
  home: number;
  away: number;
  probability: number;
}

export interface PredictionFactor {
  label: string;
  detail: string;
  direction: "home" | "away" | "neutral";
  strength: number;
}

export interface Prediction {
  homeWin: number;
  draw: number;
  awayWin: number;
  homeExpectedGoals: number;
  awayExpectedGoals: number;
  scorelines: ScorelineProbability[];
  factors: PredictionFactor[];
  confidence: "低" | "中" | "高";
  completeness: number;
  modelVersion: string;
  generatedAt: string;
}

export interface WatchScore {
  total: number;
  label: string;
  importance: number;
  uncertainty: number;
  expectedAction: number;
  styleContrast: number;
}

export interface MatchView extends MatchSeed {
  homeTeam: Team;
  awayTeam: Team;
  stories: Story[];
  sources: SourceRef[];
  prediction: Prediction;
  watchScore: WatchScore;
}
