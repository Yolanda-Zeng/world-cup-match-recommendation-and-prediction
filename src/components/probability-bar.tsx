import { formatPercent } from "@/lib/format";

interface ProbabilityBarProps {
  homeLabel: string;
  awayLabel: string;
  home: number;
  draw: number;
  away: number;
  compact?: boolean;
}

export function ProbabilityBar({
  homeLabel,
  awayLabel,
  home,
  draw,
  away,
  compact = false,
}: ProbabilityBarProps) {
  return (
    <div className={`probability ${compact ? "probability-compact" : ""}`}>
      <div className="probability-labels">
        <span>
          <strong>{formatPercent(home)}</strong> {homeLabel}胜
        </span>
        <span>
          <strong>{formatPercent(draw)}</strong> 平
        </span>
        <span>
          <strong>{formatPercent(away)}</strong> {awayLabel}胜
        </span>
      </div>
      <div className="probability-track" aria-label="胜平负概率分布">
        <span
          className="probability-home"
          style={{ width: `${home * 100}%` }}
        />
        <span
          className="probability-draw"
          style={{ width: `${draw * 100}%` }}
        />
        <span
          className="probability-away"
          style={{ width: `${away * 100}%` }}
        />
      </div>
    </div>
  );
}
