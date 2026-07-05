import type { Prediction } from "@/lib/domain";

export function ScorelineGrid({ prediction }: { prediction: Prediction }) {
  const goals = [0, 1, 2, 3, 4];
  const lookup = new Map(
    prediction.scorelines.map((item) => [`${item.home}-${item.away}`, item.probability]),
  );
  const maxProbability = Math.max(
    ...goals.flatMap((home) =>
      goals.map((away) => lookup.get(`${home}-${away}`) ?? 0),
    ),
  );

  return (
    <div className="score-grid-wrap">
      <div className="score-axis score-axis-away">加拿大进球 →</div>
      <div className="score-axis score-axis-home">南非进球 ↓</div>
      <div className="score-grid" aria-label="比分概率矩阵">
        <span className="score-grid-corner" />
        {goals.map((goal) => (
          <strong className="score-grid-label" key={`away-${goal}`}>
            {goal}
          </strong>
        ))}
        {goals.map((home) => (
          <div className="score-grid-row" key={`row-${home}`}>
            <strong className="score-grid-label">{home}</strong>
            {goals.map((away) => {
              const probability = lookup.get(`${home}-${away}`) ?? 0;
              const intensity = probability / maxProbability;
              return (
                <span
                  className="score-cell"
                  key={`${home}-${away}`}
                  title={`${home}:${away} · ${Math.round(probability * 100)}%`}
                  style={{
                    backgroundColor: `color-mix(in srgb, var(--blue) ${Math.max(8, intensity * 88)}%, var(--paper))`,
                  }}
                >
                  {Math.round(probability * 100)}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
