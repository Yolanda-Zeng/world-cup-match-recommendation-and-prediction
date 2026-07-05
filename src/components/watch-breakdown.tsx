import type { WatchScore } from "@/lib/domain";

const entries: Array<{ key: keyof WatchScore; label: string; color: string }> = [
  { key: "importance", label: "晋级影响", color: "var(--red)" },
  { key: "uncertainty", label: "比赛悬念", color: "var(--blue)" },
  { key: "expectedAction", label: "场面预期", color: "var(--green)" },
  { key: "styleContrast", label: "风格差异", color: "var(--yellow)" },
];

export function WatchBreakdown({ score }: { score: WatchScore }) {
  return (
    <div className="metric-list">
      {entries.map((entry) => {
        const value = score[entry.key];
        if (typeof value !== "number") return null;
        return (
          <div className="metric-row" key={entry.key}>
            <div className="metric-label">
              <span>{entry.label}</span>
              <strong>{value}</strong>
            </div>
            <div className="metric-track">
              <span
                style={{ width: `${value}%`, backgroundColor: entry.color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
