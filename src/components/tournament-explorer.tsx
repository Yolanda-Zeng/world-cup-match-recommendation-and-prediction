"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Activity, CalendarDays, ChevronRight, MapPin, ShieldCheck, Trophy, UsersRound } from "lucide-react";

export type ExplorerTeam = {
  id: string;
  code: string;
  name: string;
  flag: string;
  group: string;
  elo: number;
  form: number;
  attack: number;
  defense: number;
};

export type ExplorerMatch = {
  id: string;
  date: string;
  city: string;
  group: string;
  home: ExplorerTeam;
  away: ExplorerTeam;
  homeWin: number;
  draw: number;
  awayWin: number;
  watchValue: number;
  kickoff: string | null;
  status: "scheduled" | "live" | "finished" | "snapshot" | "result-unavailable";
  stageLabel: string;
  score: { home: number | null; away: number | null } | null;
};

export type ExplorerGroup = {
  name: string;
  strength: number;
  closeness: number;
  teams: ExplorerTeam[];
};

export type TournamentStage = "group" | "round32" | "round16" | "quarterSemi" | "final";

function formatDate(date: string) {
  const value = new Date(`${date}T12:00:00Z`);
  return {
    monthDay: new Intl.DateTimeFormat("zh-CN", { month: "numeric", day: "numeric" }).format(value),
    weekday: new Intl.DateTimeFormat("zh-CN", { weekday: "short" }).format(value),
  };
}

function formatKickoff(value: string | null) {
  if (!value) return null;
  return new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(value));
}

export function TournamentExplorer({
  matches,
  groups,
  dates,
  initialDate,
  currentStage,
}: {
  matches: ExplorerMatch[];
  groups: ExplorerGroup[];
  dates: string[];
  initialDate: string;
  currentStage: TournamentStage;
}) {
  const [date, setDate] = useState(initialDate);
  const [groupName, setGroupName] = useState("A");
  const dayMatches = useMemo(() => matches.filter((match) => match.date === date), [date, matches]);
  const activeGroup = groups.find((group) => group.name === groupName) ?? groups[0];
  const stages: Array<{ id: TournamentStage; label: string; meta: string }> = [
    { id: "group", label: "小组赛", meta: "72 场" },
    { id: "round32", label: "三十二强", meta: "6/28—7/3" },
    { id: "round16", label: "十六强", meta: "7/4—7/7" },
    { id: "quarterSemi", label: "八强 / 四强", meta: "7/9—7/15" },
    { id: "final", label: "决赛", meta: "7/19" },
  ];
  const activeStageIndex = stages.findIndex((stage) => stage.id === currentStage);
  const activeStageLabel = stages[activeStageIndex]?.label ?? "赛事进行中";

  return (
    <div className="tournament-explorer">
      <section className="stage-map">
        <div className="stage-map-head">
          <div><span className="eyebrow">TOURNAMENT PULSE</span><h2>现在走到哪一步？</h2></div>
          <span className="stage-current">当前阶段 · {activeStageLabel}</span>
        </div>
        <div className="stage-track">
          {stages.map((stage, index) => {
            const state = index < activeStageIndex ? "done" : index === activeStageIndex ? "active" : "future";
            return (
            <div className={`stage-node ${state}`} key={stage.id}>
              <span>{state === "done" ? <ShieldCheck size={17} /> : state === "active" ? <Activity size={17} /> : index + 1}</span>
              <strong>{stage.label}</strong><small>{stage.meta}</small>
            </div>
          );})}
        </div>
      </section>

      <section className="fixture-browser">
        <div className="section-title-row">
          <div><span className="eyebrow">MATCHDAY ARCHIVE</span><h2>按比赛日浏览</h2></div>
          <span><CalendarDays size={15} /> {dayMatches.length} 场比赛</span>
        </div>
        <div className="date-carousel" aria-label="选择比赛日期">
          {dates.map((item) => {
            const label = formatDate(item);
            return <button className={date === item ? "active" : ""} type="button" key={item} onClick={() => setDate(item)}><small>{label.weekday}</small><strong>{label.monthDay}</strong><span>{matches.filter((match) => match.date === item).length} 场</span></button>;
          })}
        </div>
        <div className="fixture-grid">
          {dayMatches.map((match) => (
            <article className="fixture-card" key={match.id}>
              <div className="fixture-meta"><span>{match.group ? `GROUP ${match.group}` : match.stageLabel}</span><span><MapPin size={13} /> {match.city}</span></div>
              <div className="fixture-teams">
                <Link href={`/teams/${match.home.id}`}><b className="team-code-badge">{match.home.code}</b><strong>{match.home.name}</strong><small>{match.home.elo} ELO</small></Link>
                <div className={`fixture-center ${match.status}`}>
                  {match.status === "result-unavailable"
                    ? <strong>—</strong>
                    : match.score && match.score.home !== null && match.score.away !== null
                    ? <strong>{match.score.home}<i>:</i>{match.score.away}</strong>
                    : <strong>VS</strong>}
                  <small>{match.status === "finished" || match.status === "result-unavailable" ? "已结束" : match.status === "live" ? "进行中" : match.status === "snapshot" ? "赛程快照" : formatKickoff(match.kickoff) ?? "赛程"}</small>
                </div>
                <Link href={`/teams/${match.away.id}`}><b className="team-code-badge">{match.away.code}</b><strong>{match.away.name}</strong><small>{match.away.elo} ELO</small></Link>
              </div>
              {match.status === "scheduled" || match.status === "snapshot" ? <>
                <div className="mini-probability"><i style={{ width: `${match.homeWin}%` }} /><i style={{ width: `${match.draw}%` }} /><i style={{ width: `${match.awayWin}%` }} /></div>
                <div className="fixture-footer"><span>赛前预测 {match.homeWin}% / {match.draw}% / {match.awayWin}%</span><strong>观赛价值 {match.watchValue}</strong></div>
              </> : <div className={`fixture-result-summary ${match.status}`}><span>{match.status === "live" ? "比赛进行中" : match.score ? "比赛已结束" : "赛果未收录"}</span></div>}
            </article>
          ))}
        </div>
      </section>

      <section className="group-atlas">
        <div className="section-title-row">
          <div><span className="eyebrow">12-GROUP ATLAS</span><h2>小组赛全景</h2></div>
          <span><UsersRound size={15} /> 48 支球队</span>
        </div>
        <div className="group-tabs" aria-label="选择小组">
          {groups.map((group) => <button className={groupName === group.name ? "active" : ""} type="button" onClick={() => setGroupName(group.name)} key={group.name}>{group.name}</button>)}
        </div>
        <div className="group-dashboard">
          <div className="group-orbit">
            <div className="group-letter"><span>GROUP</span><strong>{activeGroup.name}</strong></div>
            {activeGroup.teams.map((team, index) => <Link className={`orbit-team orbit-${index + 1}`} href={`/teams/${team.id}`} key={team.id}><b className="team-code-badge">{team.code}</b><span>{team.name}</span></Link>)}
          </div>
          <div className="group-team-table">
            <div className="group-insights">
              <article><Trophy size={18} /><span>平均实力</span><strong>{activeGroup.strength}</strong></article>
              <article><Activity size={18} /><span>实力接近度</span><strong>{activeGroup.closeness}</strong></article>
            </div>
            {activeGroup.teams.toSorted((a, b) => b.elo - a.elo).map((team, index) => (
              <Link href={`/teams/${team.id}`} key={team.id}>
                <span className="team-rank">{index + 1}</span><b className="team-code-badge small">{team.code}</b><strong>{team.name}</strong>
                <span className="team-spark"><i style={{ height: `${Math.max(20, team.attack)}%` }} /><i style={{ height: `${Math.max(20, team.defense)}%` }} /><i style={{ height: `${Math.max(20, team.form)}%` }} /></span>
                <small>攻 {team.attack} · 守 {team.defense} · 状态 {team.form}</small><ChevronRight size={16} />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
