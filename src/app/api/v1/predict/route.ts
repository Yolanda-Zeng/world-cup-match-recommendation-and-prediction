import { NextRequest, NextResponse } from "next/server";

import { predictScore } from "@/lib/insights";
import { defaultModelWeights, predictMatch, type ModelWeights } from "@/lib/predictor";
import { teamById } from "@/lib/world-cup-data";

function numberParam(request: NextRequest, key: keyof ModelWeights) {
  const value = Number(request.nextUrl.searchParams.get(key));
  return Number.isFinite(value) && value >= 0 && value <= 100
    ? value
    : defaultModelWeights[key];
}

export function GET(request: NextRequest) {
  const homeId = request.nextUrl.searchParams.get("home") ?? "bra";
  const awayId = request.nextUrl.searchParams.get("away") ?? "fra";
  const home = teamById.get(homeId);
  const away = teamById.get(awayId);

  if (!home || !away || home.id === away.id) {
    return NextResponse.json({ error: "请选择两支不同的参赛球队" }, { status: 400 });
  }

  const weights: ModelWeights = {
    elo: numberParam(request, "elo"),
    form: numberParam(request, "form"),
    matchup: numberParam(request, "matchup"),
    history: numberParam(request, "history"),
  };

  return NextResponse.json({
    home,
    away,
    prediction: predictMatch(home, away, weights),
    score: predictScore(home, away, weights),
    generatedAt: new Date().toISOString(),
    dataCutoff: "2026-06-05",
  });
}
