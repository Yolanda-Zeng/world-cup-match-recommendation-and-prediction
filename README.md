# 值得90′ · 世界杯观赛雷达

面向中文用户的世界杯观赛决策助手：区分“哪场值得看”和“谁更可能赢”，并展示可追溯的场边故事与预测依据。

## 本地启动

```bash
npm install
npm run dev
```

打开 <http://127.0.0.1:3000/>。

## 数据模式

项目支持两种数据模式：

- `snapshot`：默认模式，使用仓库内的 2026 赛程快照和截至 2026-06-05 的国际比赛历史特征。
- `connected`：配置 football-data.org 服务端密钥后，每 60 秒刷新世界杯赛程、状态和比分；接口失败时自动回退到快照。

复制 `.env.example` 为 `.env.local` 并填写：

```bash
FOOTBALL_DATA_API_KEY=your_server_side_token
```

密钥仅由服务端读取。可用以下命令测试供应商覆盖：

```bash
npm run probe:data
```

## 主要页面

- `/`：今日推荐、场边情报和个性化观赛指数
- `/schedule`：比赛日、赛事阶段与 12 组全景
- `/teams/:id`：48 支球队的历史实力和阵容资料
- `/predict`：自由选择球队并调整预测权重
- `/data`：数据来源、更新时间与预测方法

## 校验

```bash
npm run typecheck
npm run lint
npm run build
```

第三方数据及代码归属见 [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md)。

## 产品文档

- [产品规划](./docs/PRODUCT_PLAN.md)
- [项目复盘与重构建议](./docs/PROJECT_RETROSPECTIVE.md)
