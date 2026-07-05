"use client";

import { useState } from "react";
import { Coffee, Drama, Scale, Zap } from "lucide-react";

import type { WatchScore } from "@/lib/domain";

const modes = [
  { id: "balanced", label: "综合推荐", icon: Scale, weights: [0.35, 0.3, 0.25, 0.1] },
  { id: "story", label: "剧情党", icon: Drama, weights: [0.44, 0.38, 0.1, 0.08] },
  { id: "action", label: "场面党", icon: Zap, weights: [0.16, 0.2, 0.46, 0.18] },
  { id: "sleep", label: "熬夜慎重", icon: Coffee, weights: [0.48, 0.36, 0.1, 0.06] },
] as const;

export function WatchPersona({ score }: { score: WatchScore }) {
  const [modeId, setModeId] = useState<(typeof modes)[number]["id"]>("balanced");
  const mode = modes.find((item) => item.id === modeId)!;
  const values = [score.importance, score.uncertainty, score.expectedAction, score.styleContrast];
  const personalized = Math.round(values.reduce((sum, value, index) => sum + value * mode.weights[index], 0));
  const verdict = personalized >= 86 ? "闹钟值得定" : personalized >= 74 ? "值得腾出 90 分钟" : personalized >= 62 ? "看时间安排" : "集锦更划算";

  return (
    <div className="watch-persona">
      <div className="persona-modes">
        {modes.map(({ id, label, icon: Icon }) => <button className={modeId === id ? "active" : ""} type="button" onClick={() => setModeId(id)} key={id}><Icon size={16} />{label}</button>)}
      </div>
      <div className="persona-output">
        <div className="persona-ring" style={{ "--score": personalized } as React.CSSProperties}><div><strong>{personalized}</strong><span>你的指数</span></div></div>
        <div><span className="eyebrow">PERSONAL VERDICT</span><h3>{verdict}</h3><p>评分随你的观赛偏好即时重算，不再用同一个数字替所有人做决定。</p></div>
      </div>
      <div className="persona-metrics">
        {[["晋级影响", score.importance], ["比赛悬念", score.uncertainty], ["场面预期", score.expectedAction], ["风格反差", score.styleContrast]].map(([label, value], index) => <article key={String(label)}><span>{label}</span><strong>{value}</strong><div>{Array.from({ length: 10 }, (_, dot) => <i className={dot < Math.round(Number(value) / 10) ? "on" : ""} key={dot} />)}</div><small>本模式权重 {Math.round(mode.weights[index] * 100)}%</small></article>)}
      </div>
    </div>
  );
}
