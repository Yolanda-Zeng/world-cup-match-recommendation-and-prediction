import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Activity, ArrowUpRight, Database, Footprints, Goal, Shield, Sparkles, Trophy, UsersRound } from "lucide-react";

import { TeamSelector } from "@/components/team-selector";
import { getTeamHistory } from "@/lib/history";
import { getSquad, type SquadPosition } from "@/lib/squads";
import { groups, matches, teamById, teams } from "@/lib/world-cup-data";

const aliases: Record<string, string> = { canada: "can", "south-africa": "rsa" };

function resolvedId(id: string) {
  return aliases[id] ?? id;
}

function radarPoints(values: number[]) {
  const center = 100;
  const radius = 76;
  return values.map((value, index) => {
    const angle = -Math.PI / 2 + (index * Math.PI * 2) / values.length;
    const distance = radius * (value / 100);
    return `${center + Math.cos(angle) * distance},${center + Math.sin(angle) * distance}`;
  }).join(" ");
}

export function generateStaticParams() {
  return [...teams.map((team) => ({ id: team.id })), { id: "canada" }, { id: "south-africa" }];
}

export async function generateMetadata(props: PageProps<"/teams/[id]">): Promise<Metadata> {
  const { id } = await props.params;
  return { title: teamById.get(resolvedId(id))?.name ?? "球队" };
}

export default async function TeamPage(props: PageProps<"/teams/[id]">) {
  const { id } = await props.params;
  const team = teamById.get(resolvedId(id));
  if (!team) notFound();
  const history = getTeamHistory(team.id);
  const squad = getSquad(team.id);
  const group = groups.find((item) => item.name === team.group)!;
  const groupMatches = matches.filter((match) => match.homeId === team.id || match.awayId === team.id);
  const strengthValues = [
    Math.max(15, Math.min(100, ((team.elo - 1300) / 800) * 100)),
    history?.adjustedFormScore ?? team.form,
    team.attack,
    team.defense,
    Math.min(100, (history?.matchesAvailable ?? 0) / 7),
  ];
  const hue = (team.id.charCodeAt(0) * 13 + team.id.charCodeAt(team.id.length - 1) * 7) % 360;
  const positions: SquadPosition[] = ["门将", "后卫", "中场", "前锋"];

  return (
    <main className="page-stack interior-page team-page-v2" style={{ "--team-hue": hue } as React.CSSProperties}>
      <div className="team-page-tools"><TeamSelector teams={teams} activeId={team.id} /><Link href={`/predict?home=${team.id}`}><Sparkles size={16} />拿 {team.name} 预测一场</Link></div>

      <section className="team-hero-v2">
        <div className="team-identity">
          <span className="team-flag-xl team-code-xl">{team.code}</span>
          <div><span className="eyebrow">GROUP {team.group} · TEAM DOSSIER</span><h1>{team.name}</h1><p>{team.sourceName}</p></div>
        </div>
        <div className="team-radar-wrap">
          <svg className="team-radar" viewBox="0 0 200 200" role="img" aria-label="球队综合实力雷达图">
            {[1, .75, .5, .25].map((scale) => <polygon key={scale} points={radarPoints([100 * scale, 100 * scale, 100 * scale, 100 * scale, 100 * scale])} />)}
            <line x1="100" y1="100" x2="100" y2="24" /><line x1="100" y1="100" x2="172" y2="77" /><line x1="100" y1="100" x2="145" y2="162" /><line x1="100" y1="100" x2="55" y2="162" /><line x1="100" y1="100" x2="28" y2="77" />
            <polygon className="radar-value" points={radarPoints(strengthValues)} />
          </svg>
          <span className="radar-label label-1">实力</span><span className="radar-label label-2">状态</span><span className="radar-label label-3">进攻</span><span className="radar-label label-4">防守</span><span className="radar-label label-5">经验</span>
        </div>
        <div className="team-key-stats">
          <article><Trophy size={18} /><span>历史 Elo</span><strong>{team.elo}</strong></article>
          <article><Activity size={18} /><span>校正状态</span><strong>{history?.adjustedFormScore ?? "—"}</strong></article>
          <article><Database size={18} /><span>历史样本</span><strong>{history?.matchesAvailable ?? "—"}</strong></article>
        </div>
      </section>

      <section className="team-strength-board">
        <div className="section-title-row"><div><span className="eyebrow">STRENGTH DNA</span><h2>综合实力画像</h2></div><span>数据截至 {history?.lastMatchDate ?? "—"}</span></div>
        <div className="strength-cards">
          <article className="strength-card attack"><span><Goal size={20} /></span><small>进攻效率</small><strong>{team.attack}</strong><div className="radial-meter" style={{ "--value": team.attack } as React.CSSProperties} /></article>
          <article className="strength-card defense"><span><Shield size={20} /></span><small>防守韧性</small><strong>{team.defense}</strong><div className="radial-meter" style={{ "--value": team.defense } as React.CSSProperties} /></article>
          <article className="strength-card form"><span><Footprints size={20} /></span><small>近 20 场状态</small><strong>{team.form}</strong><div className="form-mosaic">{history?.recent.slice(0, 12).map((match) => <i className={match.result.toLowerCase()} title={`${match.date} vs ${match.opponent} ${match.goalsFor}:${match.goalsAgainst}`} key={`${match.date}-${match.opponent}`} />)}</div></article>
          <article className="strength-card group"><span><UsersRound size={20} /></span><small>{team.group} 组实力序位</small><strong>#{group.teams.toSorted((a, b) => b.elo - a.elo).findIndex((item) => item.id === team.id) + 1}</strong><p>组内平均强度 {group.strength} · 接近度 {group.closeness}</p></article>
        </div>
      </section>

      <section className="team-history-section">
        <div className="section-title-row"><div><span className="eyebrow">RECENT HISTORY</span><h2>最近比赛，逐场有据</h2></div><span>{history?.recentRecord.wins ?? 0}胜 {history?.recentRecord.draws ?? 0}平 {history?.recentRecord.losses ?? 0}负</span></div>
        <div className="history-timeline">
          {history?.recent.slice(0, 8).map((match) => (
            <article key={`${match.date}-${match.opponent}`}>
              <time>{match.date}</time><span className={`history-result ${match.result.toLowerCase()}`}>{match.result}</span>
              <div><strong>{team.name} {match.goalsFor}<i>:</i>{match.goalsAgainst} {match.opponent}</strong><small>{match.tournament} · {match.neutral ? "中立场" : "非中立场"}</small></div>
            </article>
          ))}
        </div>
      </section>

      <section className="squad-section">
        <div className="section-title-row"><div><span className="eyebrow">SQUAD BY POSITION</span><h2>阵容与位置</h2></div>{squad ? <a href={squad.sourceUrl} target="_blank" rel="noreferrer">FIFA 来源 <ArrowUpRight size={14} /></a> : <span>阵容资料</span>}</div>
        {squad ? <>
          {squad.coverage === "key-players" ? <p className="coverage-note">核心球员名单（非完整阵容）· 更新于 {squad.updatedAt}</p> : <p className="coverage-note verified">完整名单 · 更新于 {squad.updatedAt}</p>}
          <div className="position-grid">
            {positions.map((position) => <article key={position}><header><span>{position === "门将" ? "GK" : position === "后卫" ? "DF" : position === "中场" ? "MF" : "FW"}</span><strong>{position}</strong><small>{squad.players.filter((player) => player.position === position).length} 人</small></header>{squad.players.filter((player) => player.position === position).map((player) => <div key={player.name}><strong>{player.name}</strong>{player.note ? <small>{player.note}</small> : null}</div>)}</article>)}
          </div>
        </> : <div className="squad-empty"><UsersRound size={28} /><strong>阵容资料暂未收录</strong><p>可前往 FIFA 球队中心查看最新官方资料。</p><a href="https://www.fifa.com/en/tournaments/mens/worldcup/canadamexicousa2026/teams" target="_blank" rel="noreferrer">查看 FIFA 球队中心 <ArrowUpRight size={14} /></a></div>}
      </section>

      <section className="group-opponents">
        <div className="section-title-row"><div><span className="eyebrow">GROUP ROUTE</span><h2>{team.group} 组的三场对局</h2></div></div>
        <div>{groupMatches.map((match) => { const opponentId = match.homeId === team.id ? match.awayId : match.homeId; const opponent = teamById.get(opponentId)!; return <article key={match.id}><time>{match.date}</time><span className="team-code-badge small">{opponent.code}</span><strong>vs {opponent.name}</strong><small>{match.city}</small><Link href={`/predict?home=${team.id}&away=${opponent.id}`}>预测 <ArrowUpRight size={14} /></Link></article>; })}</div>
      </section>
    </main>
  );
}
