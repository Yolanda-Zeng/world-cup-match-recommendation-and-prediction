import type {
  MatchSeed,
  Prediction,
  PredictionFactor,
  ScorelineProbability,
  Team,
  WatchScore,
} from "@/lib/domain";

const MAX_GOALS = 7;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function factorial(value: number) {
  let result = 1;
  for (let index = 2; index <= value; index += 1) result *= index;
  return result;
}

function poisson(goals: number, lambda: number) {
  return (Math.exp(-lambda) * lambda ** goals) / factorial(goals);
}

function round(value: number, digits = 2) {
  const multiplier = 10 ** digits;
  return Math.round(value * multiplier) / multiplier;
}

function normalizedEntropy(probabilities: number[]) {
  const entropy = -probabilities.reduce(
    (sum, probability) =>
      probability > 0 ? sum + probability * Math.log(probability) : sum,
    0,
  );
  return entropy / Math.log(probabilities.length);
}

function profileDistance(home: Team, away: Team) {
  const keys = Object.keys(home.profile) as Array<keyof Team["profile"]>;
  return (
    keys.reduce(
      (sum, key) => sum + Math.abs(home.profile[key] - away.profile[key]),
      0,
    ) /
    keys.length /
    100
  );
}

function buildFactors(home: Team, away: Team): PredictionFactor[] {
  const eloGap = home.elo - away.elo;
  const attackGap = home.profile.attack - away.profile.attack;
  const transitionGap = home.profile.transition - away.profile.transition;

  return [
    {
      label: "基础实力",
      detail:
        Math.abs(eloGap) < 45
          ? "内部 Elo 基线接近，单场不确定性较高"
          : `${eloGap > 0 ? home.shortName : away.shortName}在内部 Elo 基线上领先`,
      direction: Math.abs(eloGap) < 25 ? "neutral" : eloGap > 0 ? "home" : "away",
      strength: clamp(Math.abs(eloGap) / 180, 0.12, 0.85),
    },
    {
      label: "进攻质量",
      detail: `${attackGap >= 0 ? home.shortName : away.shortName}拥有更高的进攻基线`,
      direction: attackGap >= 0 ? "home" : "away",
      strength: clamp(Math.abs(attackGap) / 30, 0.1, 0.78),
    },
    {
      label: "转换速度",
      detail: "两队的转换效率会决定比赛是否进入开放节奏",
      direction:
        Math.abs(transitionGap) < 5 ? "neutral" : transitionGap > 0 ? "home" : "away",
      strength: clamp(Math.abs(transitionGap) / 35, 0.12, 0.66),
    },
    {
      label: "淘汰赛波动",
      detail: "首轮淘汰赛会放大定位球、红牌与加时等偶然因素",
      direction: "neutral",
      strength: 0.58,
    },
  ];
}

export function createPrediction(home: Team, away: Team): Prediction {
  const eloTerm = (home.elo - away.elo) / 700;
  const homeAttackTerm = (home.profile.attack - away.profile.defense) / 210;
  const awayAttackTerm = (away.profile.attack - home.profile.defense) / 210;

  const homeExpectedGoals = clamp(
    1.28 * Math.exp(eloTerm * 0.55 + homeAttackTerm),
    0.35,
    3.2,
  );
  const awayExpectedGoals = clamp(
    1.18 * Math.exp(-eloTerm * 0.55 + awayAttackTerm),
    0.35,
    3.2,
  );

  const scorelines: ScorelineProbability[] = [];
  let homeWin = 0;
  let draw = 0;
  let awayWin = 0;

  for (let homeGoals = 0; homeGoals <= MAX_GOALS; homeGoals += 1) {
    for (let awayGoals = 0; awayGoals <= MAX_GOALS; awayGoals += 1) {
      const probability =
        poisson(homeGoals, homeExpectedGoals) * poisson(awayGoals, awayExpectedGoals);
      scorelines.push({ home: homeGoals, away: awayGoals, probability });
      if (homeGoals > awayGoals) homeWin += probability;
      else if (homeGoals === awayGoals) draw += probability;
      else awayWin += probability;
    }
  }

  const total = homeWin + draw + awayWin;
  const normalizedScorelines = scorelines
    .map((scoreline) => ({
      ...scoreline,
      probability: scoreline.probability / total,
    }))
    .sort((a, b) => b.probability - a.probability);

  return {
    homeWin: round(homeWin / total, 4),
    draw: round(draw / total, 4),
    awayWin: round(awayWin / total, 4),
    homeExpectedGoals: round(homeExpectedGoals),
    awayExpectedGoals: round(awayExpectedGoals),
    scorelines: normalizedScorelines,
    factors: buildFactors(home, away),
    confidence: "低",
    completeness: 58,
    modelVersion: "baseline-0.1.0",
    generatedAt: "2026-06-28T04:00:00.000Z",
  };
}

export function createWatchScore(
  match: MatchSeed,
  home: Team,
  away: Team,
  prediction: Prediction,
): WatchScore {
  const uncertainty = normalizedEntropy([
    prediction.homeWin,
    prediction.draw,
    prediction.awayWin,
  ]);
  const expectedAction = clamp(
    (prediction.homeExpectedGoals + prediction.awayExpectedGoals - 1.4) / 2.4,
    0,
    1,
  );
  const styleContrast = clamp(profileDistance(home, away) * 2.1, 0, 1);
  const total = Math.round(
    100 *
      (0.35 * match.importance +
        0.3 * uncertainty +
        0.25 * expectedAction +
        0.1 * styleContrast),
  );

  const label =
    total >= 90
      ? "错过可惜"
      : total >= 75
        ? "值得熬夜"
        : total >= 60
          ? "有空再看"
          : "看集锦即可";

  return {
    total,
    label,
    importance: Math.round(match.importance * 100),
    uncertainty: Math.round(uncertainty * 100),
    expectedAction: Math.round(expectedAction * 100),
    styleContrast: Math.round(styleContrast * 100),
  };
}
