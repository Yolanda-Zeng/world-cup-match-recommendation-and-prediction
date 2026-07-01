import Link from "next/link";

type DataNoticeProps = {
  mode?: "snapshot" | "live";
  scheduleUpdatedAt?: string;
  historyUpdatedAt?: string;
};

function shortDate(value: string) {
  const [, month, day] = value.slice(0, 10).split("-");
  return `${Number(month)}月${Number(day)}日`;
}

export function DataNotice({
  mode = "snapshot",
  scheduleUpdatedAt = "2026-06-28",
  historyUpdatedAt = "2026-06-05",
}: DataNoticeProps) {
  return (
    <aside className="data-notice">
      <span className={`data-status-dot ${mode}`} aria-hidden="true" />
      <p>
        <strong>{mode === "live" ? "赛程已同步" : "赛程快照"}</strong>
        赛程更新至 {shortDate(scheduleUpdatedAt)} · 历史状态更新至 {shortDate(historyUpdatedAt)}
      </p>
      <Link className="data-badge" href="/data">
        数据说明
      </Link>
    </aside>
  );
}
