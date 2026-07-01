import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ProbabilityBar } from "@/components/probability-bar";
import { ScorelineGrid } from "@/components/scoreline-grid";
import { SectionHeading } from "@/components/section-heading";
import { SourceLink } from "@/components/source-link";
import { WatchBreakdown } from "@/components/watch-breakdown";
import { getMatch, getMatches } from "@/lib/data";
import { formatKickoff } from "@/lib/format";

export function generateStaticParams() {
  return getMatches().map((match) => ({ id: match.id }));
}

export async function generateMetadata(
  props: PageProps<"/matches/[id]">,
): Promise<Metadata> {
  const { id } = await props.params;
  const match = getMatch(id);
  return { title: match ? `${match.homeTeam.name} vs ${match.awayTeam.name}` : "比赛" };
}

export default async function MatchPage(props: PageProps<"/matches/[id]">) {
  const { id } = await props.params;
  const match = getMatch(id);
  if (!match) notFound();
  const kickoff = formatKickoff(match.kickoff);
  const topScorelines = match.prediction.scorelines.slice(0, 3);

  return (
    <main className="page-stack interior-page">
      <section
        className="match-detail-hero"
        style={
          {
            "--home-color": match.homeTeam.primary,
            "--away-color": match.awayTeam.primary,
          } as React.CSSProperties
        }
      >
        <div className="match-detail-meta">
          <Link href="/">← 返回今日推荐</Link>
          <span>{match.stage} · {match.city}</span>
        </div>

        <div className="match-detail-teams">
          <Link href={`/teams/${match.homeTeam.id}`}>
            <span>{match.homeTeam.flag}</span>
            <small>{match.homeTeam.code}</small>
            <h1>{match.homeTeam.name}</h1>
          </Link>
          <div className="match-detail-center">
            <span>{kickoff.date}</span>
            <strong>{kickoff.time}</strong>
            <small>上海时间</small>
          </div>
          <Link href={`/teams/${match.awayTeam.id}`}>
            <span>{match.awayTeam.flag}</span>
            <small>{match.awayTeam.code}</small>
            <h1>{match.awayTeam.name}</h1>
          </Link>
        </div>

        <div className="detail-score-row">
          <div className="detail-watch-score">
            <strong>{match.watchScore.total}</strong>
            <span>观赛价值 · {match.watchScore.label}</span>
          </div>
          <ProbabilityBar
            homeLabel={match.homeTeam.shortName}
            awayLabel={match.awayTeam.shortName}
            home={match.prediction.homeWin}
            draw={match.prediction.draw}
            away={match.prediction.awayWin}
          />
          <div className="model-state">
            <span>模型信心 {match.prediction.confidence}</span>
            <span>数据完整度 {match.prediction.completeness}%</span>
          </div>
        </div>
      </section>

      <section className="split-section detail-split">
        <div className="score-explainer">
          <span className="eyebrow">WHY WATCH</span>
          <h2>两支从未赢过世界杯淘汰赛的球队，只能留下一支。</h2>
          <p>
            这是两队队史第一场世界杯淘汰赛。赛前概率略偏向加拿大，但差距不足以消除淘汰赛的高波动。
          </p>
        </div>
        <WatchBreakdown score={match.watchScore} />
      </section>

      <section className="content-section match-keys-section">
        <SectionHeading eyebrow="MATCH KEYS" title="真正可能改变结果的变量" aside={<span className="verified-note">3 个关键变量</span>} />
        <div className="match-key-grid">
          {match.prediction.factors.slice(0, 3).map((factor, index) => (
            <article key={factor.label}><span>0{index + 1}</span><small>{factor.label}</small><strong>{factor.detail}</strong><div className={`key-direction ${factor.direction}`}>{factor.direction === "home" ? match.homeTeam.name : factor.direction === "away" ? match.awayTeam.name : "高波动变量"}</div></article>
          ))}
        </div>
      </section>

      <section className="analysis-grid">
        <article className="analysis-panel scoreline-panel">
          <span className="eyebrow">SCORE MATRIX</span>
          <h2>比分可能落在哪里</h2>
          <div className="expected-goals">
            <div><strong>{match.prediction.homeExpectedGoals}</strong><span>南非模型预期进球</span></div>
            <span>:</span>
            <div><strong>{match.prediction.awayExpectedGoals}</strong><span>加拿大模型预期进球</span></div>
          </div>
          <ScorelineGrid prediction={match.prediction} />
          <div className="top-scorelines">
            {topScorelines.map((scoreline) => (
              <span key={`${scoreline.home}-${scoreline.away}`}>
                {scoreline.home}:{scoreline.away}
                <strong>{Math.round(scoreline.probability * 100)}%</strong>
              </span>
            ))}
          </div>
        </article>

        <article className="analysis-panel factors-panel">
          <span className="eyebrow">MODEL FACTORS</span>
          <h2>模型看见了什么</h2>
          <div className="factor-list">
            {match.prediction.factors.map((factor) => (
              <div className="factor-item" key={factor.label}>
                <div>
                  <strong>{factor.label}</strong>
                  <span className={`factor-direction ${factor.direction}`}>
                    {factor.direction === "home"
                      ? match.homeTeam.shortName
                      : factor.direction === "away"
                        ? match.awayTeam.shortName
                        : "中性"}
                  </span>
                </div>
                <p>{factor.detail}</p>
                <div className="factor-track"><span style={{ width: `${factor.strength * 100}%` }} /></div>
              </div>
            ))}
          </div>
          <div className="prototype-warning model-coverage-note">
            当前预测覆盖球队实力、近期赛果与攻防特征。<Link href="/data">查看数据与方法 →</Link>
          </div>
        </article>
      </section>

      <section className="content-section source-section">
        <SectionHeading eyebrow="PROVENANCE" title="数据从哪里来" />
        <div className="source-list">
          {match.sources.map((source) => (
            <article key={source.id}>
              <div><SourceLink source={source} /><time>{source.accessedAt}</time></div>
              <h3>{source.title}</h3>
            </article>
          ))}
        </div>
        <p className="method-note">
          赛程、历史交手和人物背景来自 FIFA；胜平负与比分情景由自建 Elo 和泊松进球分布计算。<Link href="/data">查看完整方法 →</Link>
        </p>
      </section>
    </main>
  );
}
