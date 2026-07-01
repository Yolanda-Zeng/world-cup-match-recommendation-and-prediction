export function formatPercent(value: number) {
  return `${Math.round(value * 100)}%`;
}

export function formatKickoff(iso: string) {
  const date = new Date(iso);
  return {
    date: new Intl.DateTimeFormat("zh-CN", {
      month: "long",
      day: "numeric",
      weekday: "short",
      timeZone: "Asia/Shanghai",
    }).format(date),
    time: new Intl.DateTimeFormat("zh-CN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Shanghai",
    }).format(date),
  };
}
