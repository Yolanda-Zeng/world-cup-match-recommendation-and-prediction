<div align="center">

# 值得90′ · 世界杯观赛雷达

**不只预测谁会赢，更帮你决定今晚哪场值得看。**

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=111)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/License-Apache%202.0-D22128?logo=apache)](./LICENSE)
[![Status](https://img.shields.io/badge/Status-Experimental%20Prototype-F3C900)](#项目状态与限制)

<img src="./docs/images/home-recommendation.png" alt="值得90′ 世界杯观赛雷达首页，展示今日推荐与头号比赛" width="100%" />

</div>

## 项目简介

**值得90′** 是一款面向中文球迷的世界杯观赛决策原型。它把两个经常被混在一起的问题拆开：

1. **哪场比赛值得投入完整 90 分钟？** 结合赛事重要性、胜负悬念、预期场面和风格反差生成观赛建议。
2. **哪支球队更可能获胜？** 使用 Elo、近期状态、攻防匹配与历史交锋构建可解释的实验性概率预测。

项目提供首页推荐、104 场赛程浏览、48 支球队档案、比赛详情、无剧透模式、对阵预测实验室和数据方法说明。所有截图均来自本仓库原型的实际生产构建。

> [!CAUTION]
> 当前版本是用于验证产品方向和工程结构的**实验原型**。预测尚未经过正式概率校准，不构成投注、理财或任何形式的决策建议；快照模式也不代表实时赛况。

## 界面预览

### 赛事阶段与赛程浏览

从小组赛到决赛展示赛事所处阶段，并按比赛日浏览赛程、分组与晋级路径。

<img src="./docs/images/tournament-schedule.png" alt="世界杯赛事阶段地图与按比赛日浏览界面" width="100%" />

### 对阵预测实验室

自由选择两支球队，调整长期实力、近期状态、攻防匹配和历史交锋权重，观察胜平负概率与可能比分如何变化。

<img src="./docs/images/prediction-lab.png" alt="巴西对法国的预测实验室，展示权重调节、胜平负概率和比分场景" width="100%" />

## 核心能力

| 模块 | 已实现能力 |
| --- | --- |
| 今日推荐 | 头号比赛、观赛价值、推荐理由、胜平负概率、场边故事 |
| 赛程雷达 | 104 场赛事快照、比赛日浏览、12 个小组与淘汰赛阶段视图 |
| 比赛详情 | 赛前剧情、观赛价值拆分、概率预测、比分分布与来源标注 |
| 球队档案 | 48 支球队的 Elo、攻防画像、近期状态、历史比赛与小组对手 |
| 预测实验室 | 任意两队组合、四类权重调节、概率圆环、比分场景与因素解释 |
| 无剧透模式 | 隐藏已结束比赛的敏感结果，适合补看比赛 |
| 数据降级 | 可选 football-data.org 服务端接入；失败或未配置时回退本地快照 |
| 响应式体验 | 桌面导航、移动端底部导航和触屏友好的赛程/预测布局 |

## 技术架构

```mermaid
flowchart LR
    U["浏览器 / 移动端"] --> N["Next.js 16 App Router"]
    N --> P["页面与交互组件"]
    N --> A["Route Handlers /api/v1"]
    A --> M["推荐与预测模块"]
    M --> H["Elo / 近期状态 / 交锋特征"]
    M --> S["Poisson 比分与观赛价值"]
    A --> F["football-data.org\n可选实时接入"]
    F -->|"不可用时降级"| L["本地赛程与历史快照"]
    L --> M
```

### 数据流

```mermaid
sequenceDiagram
    participant UI as Web UI
    participant API as Next.js API
    participant Provider as football-data.org
    participant Snapshot as 本地快照
    participant Model as 推荐 / 预测模型

    UI->>API: 请求赛程或预测
    alt 已配置 FOOTBALL_DATA_API_KEY
        API->>Provider: 服务端请求赛事数据
        Provider-->>API: 赛程、状态、比分
    else 未配置或供应商失败
        API->>Snapshot: 读取仓库内快照
        Snapshot-->>API: 固定时间点数据
    end
    API->>Model: 计算推荐与概率结果
    Model-->>UI: 结果 + 数据时间 + 完整度
```

## 推荐与预测方法

### 观赛价值

首页原型内部使用连续分数进行排序：

```text
35% × 赛事重要性
+ 30% × 胜负不确定性
+ 25% × 预期场面
+ 10% × 风格反差
```

- **赛事重要性：** 当前比赛对赛事进程的影响。
- **胜负不确定性：** 根据胜平负概率的信息熵估计悬念。
- **预期场面：** 依据双方预期进球估算比赛开放程度。
- **风格反差：** 比较球队攻防与转换画像差异。

### 胜平负预测

预测实验室以 Elo 为长期实力基线，再加入有界调整：

- 近期比赛状态，并对时间、赛事重要性和对手强度进行修正。
- 双方进攻与防守画像的匹配程度。
- 采用时间衰减的历史直接交锋；样本过少时向整体实力回归。
- 所有用户权重会自动归一化，单个因素不能无限覆盖其余信息。

比分场景使用简化 Poisson 基线生成。接口同时返回模型版本、数据覆盖率和低置信度标记，避免把实验结果伪装成确定结论。更完整的反思和重构方向见[项目复盘](./docs/PROJECT_RETROSPECTIVE.md)。

## 技术栈

- **框架：** Next.js 16、React 19、App Router、Route Handlers
- **语言：** TypeScript 5
- **样式：** Tailwind CSS 4 + 项目级 CSS 视觉系统
- **图标：** Lucide React
- **数据：** 仓库内 JSON 快照、可选 football-data.org API
- **质量检查：** ESLint、TypeScript、Next.js Production Build

## 快速开始

### 环境要求

- Node.js 20+
- npm 10+

### 安装并启动

```bash
git clone https://github.com/Yolanda-Zeng/world-cup-match-recommendation-and-prediction.git
cd world-cup-match-recommendation-and-prediction
npm ci
npm run dev
```

访问 <http://127.0.0.1:3000>。

项目默认使用本地快照，不配置外部密钥也可以完整浏览原型。

### 可选：连接赛事数据供应商

```powershell
Copy-Item .env.example .env.local
```

macOS / Linux：

```bash
cp .env.example .env.local
```

在 `.env.local` 中填写：

```dotenv
FOOTBALL_DATA_API_KEY=your_server_side_token
```

密钥只在服务端读取，不会被发送到浏览器。可运行 `npm run probe:data` 检查供应商对目标赛事的覆盖情况。

## 数据模式

| 模式 | 触发条件 | 行为 |
| --- | --- | --- |
| `snapshot` | 默认；无密钥或外部接口失败 | 使用仓库内 2026 赛程与历史特征快照 |
| `connected` | 配置有效的 `FOOTBALL_DATA_API_KEY` | 服务端每 60 秒重新验证赛事数据，失败时自动降级 |

页面会明确显示数据模式和更新时间。历史国际比赛快照截止 **2026-06-05**；仓库中的赛事展示快照更新至 **2026-06-28**。

## 页面与 API

### 页面路由

| 路径 | 用途 |
| --- | --- |
| `/` | 今日头号推荐、场边故事和观赛价值 |
| `/schedule` | 赛事阶段、比赛日、分组和赛程 |
| `/matches/:id` | 单场比赛详情与预测依据 |
| `/teams/:id` | 球队档案、实力画像与阵容信息 |
| `/predict` | 自定义对阵与权重实验室 |
| `/data` | 数据来源、更新时间与方法说明 |

### API 路由

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `GET` | `/api/v1/home/today` | 首页推荐、生成时间和当前数据模式 |
| `GET` | `/api/v1/tournament/matches?dateFrom=2026-06-11&dateTo=2026-07-20` | 赛事供应商数据或快照降级结果 |
| `GET` | `/api/v1/predict?home=bra&away=fra` | 指定两队的实验性预测 |
| `GET` | `/api/v1/predict?home=bra&away=fra&elo=50&form=20&matchup=15&history=15` | 带自定义权重的预测 |

## 可用命令

| 命令 | 用途 |
| --- | --- |
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 创建生产构建并验证所有路由 |
| `npm start` | 启动生产服务器 |
| `npm run lint` | 运行 ESLint |
| `npm run typecheck` | 运行 TypeScript 类型检查 |
| `npm run probe:data` | 探测 football-data.org 数据覆盖 |

## 项目结构

```text
├─ data/raw/                    # 第三方原始数据与许可证
├─ docs/
│  ├─ images/                  # README 真实运行截图
│  ├─ PRODUCT_PLAN.md          # 产品规划
│  └─ PROJECT_RETROSPECTIVE.md # 项目复盘与重构建议
├─ scripts/                    # 数据供应商探测工具
├─ src/
│  ├─ app/                     # 页面与 /api/v1 Route Handlers
│  ├─ components/              # 导航、预测、赛程与可视化组件
│  ├─ data/                    # 赛事及历史特征快照
│  └─ lib/                     # 领域模型、数据适配与预测逻辑
├─ .env.example
├─ THIRD_PARTY_NOTICES.md
└─ package.json
```

## 生产构建

```bash
npm run typecheck
npm run lint
npm run build
npm start
```

若部署到 Vercel，可直接导入仓库；如需连接 football-data.org，请在部署环境中设置 `FOOTBALL_DATA_API_KEY`，不要提交 `.env.local`。

## 项目状态与限制

- 当前是完整可运行的产品原型，不是已经过真实用户验证的正式服务。
- 观赛价值中的部分输入仍来自静态配置，连续分数尚未通过历史标注或用户反馈校准。
- 概率预测是 Elo + 有界特征修正和简化 Poisson 基线，尚缺正式时间切分回测、Brier Score、Log Loss 与校准曲线。
- football-data.org 目前只负责可选赛程/状态接入，尚未形成数据库、预测快照、质量监控和告警链路。
- 阵容、伤停、首发、xG 与实时事件等关键字段仍需稳定且许可清晰的数据来源。

## 后续路线

1. 建立稳定的数据采集、实体映射、原始快照和质量监控链路。
2. 将首页升级为当天全部比赛的可比较选择器，而不是只突出一场。
3. 使用严格的时间切分回测和概率校准验证推荐/预测优于简单基线。
4. 保存每次赛前预测快照，并在赛后自动结算模型表现。
5. 加入首发、伤停、休息天数和比赛情境，形成可解释的对阵实验。

## 数据、归属与责任

- 历史国际比赛数据来自 `martj42/international_results`，采用 CC0-1.0。
- 部分种子映射与基线实现参考 `EDWINCHENC/world-cup-2026-lab`，采用 MIT License。
- 详细归属与本地数据许可见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) 和 `data/raw/`。
- 项目不隶属于 FIFA、任何国家队或数据供应商；队名、赛事名称及相关标识归各自权利方所有。

## 开源许可证

本项目原创代码基于 [Apache License 2.0](./LICENSE) 开源。第三方代码与数据继续适用其各自许可证，Apache 2.0 不会覆盖这些独立权利。

## 延伸文档

- [产品规划](./docs/PRODUCT_PLAN.md)
- [项目复盘与重构建议](./docs/PROJECT_RETROSPECTIVE.md)

