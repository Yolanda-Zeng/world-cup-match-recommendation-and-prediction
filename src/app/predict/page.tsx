import type { Metadata } from "next";

import { PredictionLab } from "@/components/prediction-lab";
import { predictScore } from "@/lib/insights";
import { defaultModelWeights, predictMatch } from "@/lib/predictor";
import { teamById, teams } from "@/lib/world-cup-data";

export const metadata: Metadata = { title: "预测实验室" };

export default async function PredictPage({ searchParams }: { searchParams: Promise<{ home?: string; away?: string }> }) {
  const query = await searchParams;
  const home = teamById.get(query.home ?? "bra") ?? teamById.get("bra")!;
  const selectedAway = teamById.get(query.away ?? "fra") ?? teamById.get("fra")!;
  const away = selectedAway.id === home.id ? teamById.get(home.id === "fra" ? "bra" : "fra")! : selectedAway;
  const initial = {
    home,
    away,
    prediction: predictMatch(home, away, defaultModelWeights),
    score: predictScore(home, away, defaultModelWeights),
    generatedAt: new Date().toISOString(),
    dataCutoff: "2026-06-05",
  };

  return (
    <main className="page-stack interior-page prediction-page">
      <header className="page-hero prediction-hero">
        <div>
          <span className="eyebrow">MATCH PREDICTION</span>
          <h1>别问水晶球。<br />自己调一场。</h1>
        </div>
        <p>自由选择 48 支球队，改变长期实力、近期状态、攻防匹配和历史交锋的权重，观察结论如何变化。</p>
      </header>
      <PredictionLab teams={teams} initial={initial} />
    </main>
  );
}
