"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Activity,
  ArrowRightLeft,
  BrainCircuit,
  Gauge,
  History,
  RotateCcw,
  Sparkles,
  Swords,
  Target,
} from "lucide-react";

import type { ScorePrediction } from "@/lib/insights";
import type { ModelWeights, Prediction } from "@/lib/predictor";
import type { Team } from "@/lib/world-cup-data";

type PredictionPayload = {
  home: Team;
  away: Team;
  prediction: Prediction;
  score: ScorePrediction;
  generatedAt: string;
  dataCutoff: string;
};

type PredictionLabProps = {
  teams: Team[];
  initial: PredictionPayload;
};

const weightConfig: Array<{
  key: keyof ModelWeights;
  label: string;
  hint: string;
  icon: typeof Gauge;
}> = [
  { key: "elo", label: "长期实力", hint: "49,339 场历史结果形成的 Elo 基线", icon: Gauge },
  { key: "form", label: "近期状态", hint: "最近 20 场，按时间与对手强度校正", icon: Activity },
  { key: "matchup", label: "攻防匹配", hint: "近期进失球的对位差异", icon: Swords },
  { key: "history", label: "直接交锋", hint: "2.5 年半衰期，样本少时自动收缩", icon: History },
];

const factorIcons = [Gauge, History, Activity, Swords, BrainCircuit];

export function PredictionLab({ teams, initial }: PredictionLabProps) {
  const [homeId, setHomeId] = useState(initial.home.id);
  const [awayId, setAwayId] = useState(initial.away.id);
  const [weights, setWeights] = useState<ModelWeights>({ elo: 50, form: 20, matchup: 15, history: 15 });
  const [result, setResult] = useState(initial);
  const [stage, setStage] = useState(0);
  const [error, setError] = useState("");

  const home = teams.find((team) => team.id === homeId)!;
  const away = teams.find((team) => team.id === awayId)!;

  function swapTeams() {
    setHomeId(awayId);
    setAwayId(homeId);
  }

  async function runPrediction() {
    setError("");
    setStage(1);
    const params = new URLSearchParams({ home: homeId, away: awayId });
    Object.entries(weights).forEach(([key, value]) => params.set(key, String(value)));

    const stageTwo = window.setTimeout(() => setStage(2), 280);
    const stageThree = window.setTimeout(() => setStage(3), 620);
    try {
      const [response] = await Promise.all([
        fetch(`/api/v1/predict?${params.toString()}`),
        new Promise((resolve) => window.setTimeout(resolve, 880)),
      ]);
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "预测失败");
      setResult(payload);
      setStage(4);
      window.setTimeout(() => setStage(0), 650);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "预测失败");
      setStage(0);
    } finally {
      window.clearTimeout(stageTwo);
      window.clearTimeout(stageThree);
    }
  }

  const probabilityGradient = `conic-gradient(var(--red) 0 ${result.prediction.home}%, var(--yellow) ${result.prediction.home}% ${result.prediction.home + result.prediction.draw}%, var(--blue) ${result.prediction.home + result.prediction.draw}% 100%)`;

  return (
    <div className="prediction-lab">
      <section className="prediction-console">
        <div className="console-head">
          <div>
            <span className="eyebrow">MATCHUP BUILDER</span>
            <h2>把两支球队放上天平</h2>
          </div>
          <button className="reset-weights" type="button" onClick={() => setWeights({ elo: 50, form: 20, matchup: 15, history: 15 })}>
            <RotateCcw size={15} /> 恢复基线
          </button>
        </div>

        <div className="team-pickers">
          <label>
            <span>球队 A</span>
            <div className="selected-team"><b className="team-code-badge">{home.code}</b><strong>{home.name}</strong><small>GROUP {home.group}</small></div>
            <select value={homeId} onChange={(event) => setHomeId(event.target.value)}>
              {teams.map((team) => <option disabled={team.id === awayId} value={team.id} key={team.id}>{team.name} · {team.group}组</option>)}
            </select>
          </label>
          <button className="swap-teams" type="button" onClick={swapTeams} aria-label="交换主客队"><ArrowRightLeft size={20} /></button>
          <label>
            <span>球队 B</span>
            <div className="selected-team"><b className="team-code-badge">{away.code}</b><strong>{away.name}</strong><small>GROUP {away.group}</small></div>
            <select value={awayId} onChange={(event) => setAwayId(event.target.value)}>
              {teams.map((team) => <option disabled={team.id === homeId} value={team.id} key={team.id}>{team.name} · {team.group}组</option>)}
            </select>
          </label>
        </div>

        <div className="weight-mixer">
          {weightConfig.map(({ key, label, hint, icon: Icon }) => (
            <label className="weight-control" key={key}>
              <span className="weight-icon"><Icon size={17} /></span>
              <span className="weight-copy"><strong>{label}</strong><small>{hint}</small></span>
              <input type="range" min="0" max="100" value={weights[key]} onChange={(event) => setWeights({ ...weights, [key]: Number(event.target.value) })} />
              <output>{weights[key]}</output>
            </label>
          ))}
        </div>

        <button className="run-prediction" type="button" onClick={runPrediction} disabled={stage > 0}>
          {stage > 0 ? <><span className="run-spinner" /> {stage === 1 ? "读取历史样本" : stage === 2 ? "校正实力与状态" : stage === 3 ? "生成比分分布" : "完成"}</> : <><Sparkles size={18} /> 开始预测</>}
        </button>
        {error ? <p className="prediction-error">{error}</p> : null}
      </section>

      <section className={`prediction-result ${stage > 0 ? "is-calculating" : ""}`}>
        <div className="result-head">
          <div><span className="eyebrow">PREDICTION OUTPUT</span><h2>{result.home.name} vs {result.away.name}</h2></div>
          <span className="confidence-chip"><Target size={14} /> 历史样本完整度 {result.prediction.dataCoverage}%</span>
        </div>

        <div className="probability-orbit">
          <div className="probability-donut" style={{ background: probabilityGradient }}>
            <div><strong>{Math.max(result.prediction.home, result.prediction.away)}%</strong><span>更可能获胜</span></div>
          </div>
          <div className="orbit-label orbit-home"><span>{result.home.code} · {result.home.name}</span><strong>{result.prediction.home}%</strong></div>
          <div className="orbit-label orbit-draw"><span>平局</span><strong>{result.prediction.draw}%</strong></div>
          <div className="orbit-label orbit-away"><span>{result.away.code} · {result.away.name}</span><strong>{result.prediction.away}%</strong></div>
        </div>

        <div className="score-scenarios">
          {result.score.scenarios.map((scenario) => (
            <article className={scenario.recommended ? "recommended" : ""} key={scenario.outcome}>
              {scenario.recommended ? <span>模型首选</span> : <span>{scenario.label}</span>}
              <strong>{scenario.homeGoals}<i>:</i>{scenario.awayGoals}</strong>
              <small>单一比分约 {scenario.probability}%</small>
            </article>
          ))}
        </div>

        <div className="prediction-factors">
          {result.prediction.factors.map((factor, index) => {
            const Icon = factorIcons[index] ?? BrainCircuit;
            return <article key={factor.id}><span><Icon size={17} /></span><div><small>{factor.label}</small><strong>{factor.value}</strong><p>{factor.detail}</p></div></article>;
          })}
        </div>

        <p className="model-footnote">历史赛果更新至 {result.dataCutoff} · <Link href="/data">查看数据与方法</Link></p>
      </section>
    </div>
  );
}
