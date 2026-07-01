import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Database, RefreshCw, ShieldCheck } from "lucide-react";

import { historyMetadata } from "@/lib/history";
import { getWorldCupFeed } from "@/lib/providers/football-data";

export const metadata: Metadata = { title: "数据与预测方法" };
export const revalidate = 60;

export default async function DataPage() {
  const feed = await getWorldCupFeed("2026-06-11", "2026-07-20");
  const connected = feed.mode === "connected";
  return (
    <main className="page-stack interior-page data-method-page">
      <header className="page-hero data-method-hero">
        <Link href="/"><ArrowLeft size={15} /> 返回首页</Link>
        <span className="eyebrow">DATA &amp; METHODOLOGY</span>
        <h1>每个数字，<br />都应该有来路。</h1>
        <p>这里集中说明数据更新时间、预测使用的信号和当前覆盖范围；比赛页面只保留对观赛决策有用的信息。</p>
      </header>

      <section className="data-method-grid">
        <article>
          <span><RefreshCw size={19} /></span>
          <small>当前数据模式</small>
          <h2>{connected ? "赛程已同步" : "赛程快照"}</h2>
          <p>{connected ? "赛程、比赛状态与比分每 60 秒刷新一次。" : "赛程结构与推荐比赛已核验至 2026-06-28。"}</p>
        </article>
        <article>
          <span><Database size={19} /></span>
          <small>历史样本</small>
          <h2>{historyMetadata.totalPlayedMatches.toLocaleString("zh-CN")} 场</h2>
          <p>国际比赛结果来自 martj42/international_results（CC0），最近一场数据为 {historyMetadata.latestPlayedDate}。</p>
        </article>
        <article>
          <span><ShieldCheck size={19} /></span>
          <small>预测覆盖</small>
          <h2>Elo + 状态 + 攻防</h2>
          <p>胜平负概率综合长期实力、近期状态、攻防匹配与直接交锋。模型预期进球并不等同于事件级 xG。</p>
        </article>
      </section>

      <section className="method-copy-grid">
        <article>
          <span className="eyebrow">WHAT IT MEANS</span>
          <h2>如何阅读预测</h2>
          <ul>
            <li>胜平负均为 90 分钟结果概率，不是确定结论。</li>
            <li>比分情景描述概率分布，不以精确比分命中率衡量模型好坏。</li>
            <li>观赛价值衡量“值不值得看”，与球队实力排名相互独立。</li>
          </ul>
        </article>
        <article>
          <span className="eyebrow">DATA COVERAGE</span>
          <h2>当前覆盖范围</h2>
          <ul>
            <li>已覆盖：长期赛果、近期状态、进失球特征、直接交锋。</li>
            <li>赛前阵容资料仅在 FIFA 官方来源可核验时展示。</li>
            <li>预测仅用于体育分析与娱乐，不构成投注建议。</li>
          </ul>
        </article>
      </section>
    </main>
  );
}
