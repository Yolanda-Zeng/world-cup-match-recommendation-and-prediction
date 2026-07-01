import Link from "next/link";

import { DataNotice } from "@/components/data-notice";
import { ProbabilityBar } from "@/components/probability-bar";
import { SectionHeading } from "@/components/section-heading";
import { StoryDeck } from "@/components/story-deck";
import { WatchPersona } from "@/components/watch-persona";
import { getFeaturedMatch } from "@/lib/data";
import { formatKickoff } from "@/lib/format";
import { getServerTimestamp } from "@/lib/server-clock";

export const revalidate = 300;

export default async function HomePage() {
  const match = getFeaturedMatch();
  if (!match) return null;
  const kickoff = formatKickoff(match.kickoff);
  const replayMode = await getServerTimestamp() >= new Date(match.kickoff).getTime();

  return (
    <main className="page-stack">
      <DataNotice />

      <section className="home-intro">
        <div>
          <span className="eyebrow">{kickoff.date} · 上海时间</span>
          <h1>
            {replayMode ? "今天补看一场，" : "今晚只看一场，"}
            <br />
            就看这场。
          </h1>
        </div>
        <p>
          {replayMode
            ? "错过直播也不用先看比分。我们把比赛重要性、赛前悬念和场面预期放在一起，帮你决定是否值得补看。"
            : "不用刷完所有赛程。我们把晋级影响、比赛悬念和场面预期放在一起，替你的睡眠做一次有理有据的牺牲。"}
        </p>
      </section>

      <section
        className="featured-match"
        style={
          {
            "--home-color": match.homeTeam.primary,
            "--away-color": match.awayTeam.primary,
          } as React.CSSProperties
        }
      >
        <div className="poster-noise" aria-hidden="true" />
        <div className="poster-26" aria-hidden="true">
          26
        </div>
        <div className="match-topline">
          <span>{match.stage}</span>
          <span>{match.city}</span>
          <span>{replayMode ? "无剧透补看" : "NO. 73"}</span>
        </div>

        <div className="featured-grid">
          <div className="watch-score-block">
            <span className="eyebrow">观赛价值</span>
            <strong>{match.watchScore.total}</strong>
            <span>{match.watchScore.label}</span>
          </div>

          <div className="versus-block">
            <div className="team-lockup team-home">
              <span className="team-flag" aria-hidden="true">
                {match.homeTeam.flag}
              </span>
              <div>
                <small>{match.homeTeam.code}</small>
                <h2>{match.homeTeam.name}</h2>
              </div>
            </div>

            <div className="kickoff-lockup">
              <span>{kickoff.time}</span>
              <small>VS</small>
            </div>

            <div className="team-lockup team-away">
              <span className="team-flag" aria-hidden="true">
                {match.awayTeam.flag}
              </span>
              <div>
                <small>{match.awayTeam.code}</small>
                <h2>{match.awayTeam.name}</h2>
              </div>
            </div>
          </div>
        </div>

        <div className="featured-bottom">
          <span className="prediction-context">赛前预测</span>
          <ProbabilityBar
            homeLabel={match.homeTeam.shortName}
            awayLabel={match.awayTeam.shortName}
            home={match.prediction.homeWin}
            draw={match.prediction.draw}
            away={match.prediction.awayWin}
          />
          <div className="match-reasons">
            <span>队史首场淘汰赛</span>
            <span>结果不确定</span>
            <span>转换速度对决</span>
          </div>
          <Link className="primary-cta" href={`/matches/${match.id}`}>
            查看胜负手与比分 <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>

      <section className="content-section">
        <SectionHeading
          eyebrow="SIDELINE INTEL"
          title="场边情报局"
          aside={<span className="verified-note">有来源 ✓ · 20 秒进入剧情</span>}
        />
        <StoryDeck stories={match.stories} sources={match.sources} />
      </section>

      <section className="watch-lab-section">
        <div className="score-explainer score-explainer-v2">
          <span className="eyebrow">WHY THIS MATCH</span>
          <h2>“值得看”不等于“强队多”。</h2>
          <p>
            淘汰赛影响、胜负不确定性、预期场面和风格反差共同决定推荐；你还可以切换观赛偏好，让评分更像你的选择。
          </p>
          <Link className="text-link" href={`/matches/${match.id}`}>
            查看预测依据 →
          </Link>
        </div>
        <WatchPersona score={match.watchScore} />
      </section>

      <section className="next-up-section">
        <SectionHeading eyebrow="NEXT UP" title="接下来怎么走" />
        <div className="path-cards">
          <article className="path-card path-card-active">
            <span>NOW</span>
            <strong>南非 / 加拿大</strong>
            <small>首轮淘汰赛 · 洛杉矶</small>
          </article>
          <article className="path-card">
            <span>NEXT</span>
            <strong>胜者 vs 1F / 2C</strong>
            <small>十六强 · 7 月 4 日</small>
          </article>
          <article className="path-card path-card-muted">
            <span>LATER</span>
            <strong>晋级后解锁</strong>
            <small>后续对阵由比赛结果决定</small>
          </article>
        </div>
      </section>
    </main>
  );
}
