"use client";

import { useEffect, useState } from "react";

export function SpoilerToggle() {
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    document.body.dataset.spoilers = hidden ? "hidden" : "shown";
  }, [hidden]);

  return (
    <button
      className="spoiler-toggle"
      type="button"
      aria-pressed={hidden}
      onClick={() => setHidden((current) => !current)}
    >
      <span className="spoiler-dot" aria-hidden="true" />
      {hidden ? "无剧透" : "显示赛果"}
    </button>
  );
}
