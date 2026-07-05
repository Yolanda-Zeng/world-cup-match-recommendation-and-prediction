"use client";

import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

export function TeamSelector({ teams, activeId }: { teams: Array<{ id: string; name: string; flag: string; group: string }>; activeId: string }) {
  const router = useRouter();
  return (
    <label className="team-selector">
      <Search size={17} />
      <span>切换球队</span>
      <select value={activeId} onChange={(event) => router.push(`/teams/${event.target.value}`)}>
        {teams.map((team) => <option value={team.id} key={team.id}>{team.id.toUpperCase()} · {team.name} · {team.group}组</option>)}
      </select>
    </label>
  );
}
