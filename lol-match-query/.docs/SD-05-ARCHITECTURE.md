# SD-05 技术方案

> 落地依据：SD-02（F1~F7）、SD-03（P1~P7）、SD-04（D1~D7）。

## 架构分层与拓扑
```
┌─ UI 层 ────────────────────────────────────────┐
│ TopBar / LeaderboardView / SummonerView        │
│ MatchList → MatchDetail(队1|队2) / RadarChart  │
│ DrilldownPanel(穿透分页) / 通用组件            │
├─ 状态/逻辑层（自定义 Hooks）───────────────────┤
│ useSummonerProfile · useLeaderboard            │
│ useMatchPage · useDrilldown                    │
├─ 数据层（D7 接口抽象）────────────────────────┤
│ DataSource 接口 → MockDataSource 实现          │
│   （seed 确定性生成 + 模拟延迟 + 内存缓存）    │
├─ 类型层 ───────────────────────────────────────┤
│ types.ts（Summoner/Match/Player/Leaderboard）  │
└────────────────────────────────────────────────┘
状态提升集中在 App：view(leaderboard|summoner)、
currentSummoner、expandedMatchId、drilldownTarget、region。
```

## 模块划分
| 编号 | 模块 | 来源功能 | 职责 |
|---|---|---|---|
| M1 | AppShell/TopBar | F7 | 视图切换、大区选择、搜索入口 |
| M2 | LeaderboardView | F5/F6 | 段位 Tab + 排名表格 |
| M3 | SummonerView | F1/F2 | 概览卡 + 对局列表容器 |
| M4 | MatchList/MatchDetail | F2/F3 | 展开式对局面板、双方玩家行 |
| M5 | RadarChart | F3 | 6 维 SVG 雷达图 + 悬停 tooltip |
| M6 | DrilldownPanel | F4 | 穿透玩家最近对局 + 分页 |
| M7 | 数据层 | F1~F6 | DataSource 接口与 mock 实现 |
| M8 | 通用组件 | 全部 | TierBadge/Pagination/EmptyState/Skeleton |

## 数据模型（types.ts）
- `Region = '艾欧尼亚' | '德玛西亚' | '峡谷之巅' | '祖安' | '皮尔特沃夫'`
- `Tier = '黄铜' | '白银' | '黄金' | '铂金' | '钻石' | '大师' | '宗师' | '王者'`（lp 区间随段位升高）
- `SummonerProfile { name, region, level, tier, lp, winRate, topChampions: string[3] }`
- `MatchPlayer { name, region, champion, kills, deaths, assists, damageDealt, damageTaken, goldEarned, visionScore, win }`
- `MatchSummary { matchId, mode, playedAt(分钟前), durationMin, win, champion, kills, deaths, assists, teamRate, players: MatchPlayer[10] }`
- `LeaderboardEntry { rank, name, region, tier, lp, winRate }`
- 雷达六维由 MatchPlayer 派生并归一化 0~100：`kill(击杀)、assist(助攻+参团)、damage(输出)、tank(承伤)、gold(经济)、vision(视野)`，按职业/位置加权生成合理分布。

## 接口契约（DataSource 方法，全部 async，模拟 150~350ms 延迟）
| 编号 | 接口 | 签名 | 说明 |
|---|---|---|---|
| A1 | searchSummoner | `(region, name) → Promise<SummonerProfile \| null>` | null = 查无此人 |
| A2 | getRecentMatches | `(region, name, page, pageSize) → Promise<Paged<MatchSummary>>` | 每玩家固定 40 局历史，pageSize 默认 10（主页）/5（穿透） |
| A3 | getMatchDetail | `(matchId) → Promise<{ blue: MatchPlayer[]; red: MatchPlayer[] }>` | 含在 A2 返回的 players 内，本接口供直连详情复用 |
| A4 | getLeaderboard | `(region, tier) → Promise<LeaderboardEntry[]>` | 每大区×段位固定 20 条，LP 降序 |

- 数据确定性：`mulberry32(hash(region+name))` 作为该玩家专属 PRNG，同名同区多次查询结果完全一致；英雄池/模式取自内置常量表。
- 缓存：MockDataSource 内 `Map` 缓存已生成玩家历史，翻页不重复生成。

## 非功能设计
- 性能：单页列表量级 ≤ 40 条，无虚拟化需求；雷达图纯 SVG 无重渲染；模拟延迟让加载态真实可见。
- 安全：纯前端无后端、无敏感数据；用户输入仅作 mock 查询键，React 默认转义防 XSS。
- 可用性：加载态（Skeleton）、空态（查无此人→引导排行榜）、禁用态（分页越界）全覆盖；键盘可触发查询（回车）。
- 可扩展：`DataSource` 接口化（D7），接真实 API 只需新增实现并在 M7 切换。

## 技术选型落地
- D1/D3/D4：Vite 5 `react-ts` 模板 + React 18 函数组件 + Hooks。
- D2：Tailwind 3，`tailwind.config.js` 扩展 SD-03 海克斯配色（hbg 底色、gold/teal 主色）。
- D5：`RadarChart.tsx` 自绘（多边形网格 + 数据面 + 顶点命中圆 + tooltip）。
- D6：无路由库，App 组件 state + 自定义 Hook 管理视图流。
- D7：`services/DataSource.ts` 接口 + `MockDataSource.ts` 实现。

## 待确认项
- 无。

**技术方案澄清完成，可以 confirm arch。**

## 方案变更（change 2026-11-25，D8 → A5）
### A5 Riot API 端点映射与能力矩阵
| 能力 | 端点（经代理） | 实测 | 映射契约 |
|---|---|---|---|
| Riot ID → puuid | `/riot/<regional>/riot/account/v1/accounts/by-riot-id/<name>/<tag>` | ✅200 | A1（查询入口，需 `名字#Tag`） |
| 等级/头像 | `/riot/<platform>/lol/summoner/v4/summoners/by-puuid/<puuid>` | ✅200 | A1 |
| 对局 ID 列表 | `/riot/<regional>/lol/match/v5/matches/by-puuid/<puuid>/ids` | ✅200 | A2（分页 start/count，hasMore 判定） |
| 对局详情 | `/riot/<regional>/lol/match/v5/matches/<matchId>` | ✅200 | A2/A3（10 人全量数据） |
| 段位榜单 | `/riot/<platform>/lol/league/v4/entries/RANKED_SOLO_5x5/<TIER>/I` | ✅200 | A4（钢铁~钻石；LP 降序取 20） |
| 王者/宗师/大师榜 | `/league/v4/{queue}/{tier}`（apex） | ❌403 | A4 → 权限受限空态 |
| 玩家段位/英雄熟练度 | 依赖 summonerId（API 已移除）/ mastery-by-summoner | ❌ | A1 段位=未定级；常用英雄从对局历史统计 |

- 区域路由：韩服 kr→asia、日服 jp1→asia、美服 na1→americas、欧洲西部 euw1→europe。
- Riot 对局 ID 存为 `<regional>|<riotMatchId>` 双段格式（mock 保持三段格式，互不冲突）。
- 英文中文名：Riot 未随 match 返回中文，经 Data Dragon `zh_CN/champion.json`（按 championId 映射）+ 缓存。
- 玩家显示名取 `riotIdGameName`（穿透用 puuid 直连，避免二次名称解析）。
- 速率控制：`pMap` 并发 5；profile/榜单/英雄表多级缓存。
