# SD-07 任务执行

> 任务编号集合与 SD-06-PLAN.md 一致（T1~T8）。回写 `✅` 前须自检 + Review 双写。
> 全自动模式声明：门 3 的"方案获用户认可"由用户预授权代为确认，方案块逐任务留痕后进入实现。

## T1 工程脚手架
- 状态：✅
- 方案：文件=`code/`（package.json、vite.config.ts、tsconfig、tailwind/postcss 配置、index.html、入口）；范围=仅工程底座不含业务；思路=Vite react-ts 结构 + Tailwind3 + tailwind.config 扩展海克斯配色；影响=全部后续任务的容器。
- 步骤：
  1. 写配置与入口文件（main.tsx / index.css / App 骨架）。✅
  2. `npm install` + `tsc --noEmit` 验证。✅
- 涉及文件：code/{package.json, vite.config.ts, tsconfig.json, tsconfig.node.json, tailwind.config.js, postcss.config.js, index.html, src/main.tsx, src/index.css, src/App.tsx}
- Review 记录：dev server 启动正常；`tsc --noEmit` 无错（期间修复一次 `noUnusedParameters` 报错：MatchDetail.rowCls 冗余参数）。2026-11-25

## T2 类型层与数据层
- 状态：✅
- 方案：文件=`src/types.ts`、`src/constants.ts`、`src/services/DataSource.ts`、`src/services/MockDataSource.ts`；范围=M7 全部（A1~A4）；思路=mulberry32 PRNG + hash(region+name) 确定性生成，玩家 40 局历史缓存，榜单 20 条/段位，模拟 150~350ms 延迟；查无此人规则：空名或 test/不存在 类名称返回 null；影响=T4~T7 的数据来源。
- 步骤：
  1. 定义类型与常量（大区/段位/英雄/模式表）。✅
  2. 实现 DataSource 接口与 MockDataSource（生成+缓存+延迟）。✅
  3. 验证确定性：同名同区两次查询结果一致、分页边界正确。✅
- 涉及文件：src/types.ts、src/constants.ts、src/services/DataSource.ts、src/services/MockDataSource.ts
- Review 记录：浏览器内动态 import 实测：profile（钻石/2765LP）与 getRecentMatches（total=40，10 条）正常；`verifyDeterminism('暗影猎手')=true`。自测中发现 **BUG1**（主体玩家 KDA 与对局摘要不一致）：genSubjectMatch 中摘要与玩家行独立生成，已修复（subject.kills/deaths/assists 对齐摘要）并复测通过（摘要与玩家行均 10/4/7）。2026-11-25

## T3 AppShell/TopBar
- 状态：✅
- 方案：文件=`src/components/TopBar.tsx`、`src/App.tsx`；范围=M1；思路=App 持有 view/region/query 状态提升，TopBar 受控渲染；默认 view=leaderboard；影响=T4/T5 的容器。
- 步骤：
  1. App 状态机与视图路由（无路由库，条件渲染）。✅
  2. TopBar：Logo、大区下拉、搜索框（回车提交）、Tab 切换。✅
- 涉及文件：src/components/TopBar.tsx、src/App.tsx
- Review 记录：浏览器实测：默认进排行榜视图；Tab/大区/搜索流转正常。2026-11-25
- 返工记录（change R7）：搜索占位符升级为 Riot ID 格式（名字#Tag）；大区列表切换为世界服务器；App 传递穿透 puuid。复测通过。2026-11-25

## T4 排行榜视图
- 状态：✅
- 方案：文件=`src/components/LeaderboardView.tsx`、`src/components/common.tsx`；范围=M2；思路=段位 Tab + 拉取 A4，LP 降序表格；影响=榜单主视图。
- 步骤：
  1. common.tsx 通用组件（M8：TierBadge/Pagination/EmptyState/Skeleton/TierTabs）。✅
  2. LeaderboardView：段位 Tab、表格渲染、大区联动刷新。✅
- 涉及文件：src/components/LeaderboardView.tsx、src/components/common.tsx
- Review 记录：快照验证：LP 降序（前 3 名金色徽章）；切白银 Tab 列表刷新且含白银徽章。2026-11-25
- 返工记录（change R7/F8）：默认段位改钻石；真实榜单（含 puuid→Riot ID 名称解析、并发 5）；apex 段位（大师/宗师/王者）显示受限空态；错误态接入。实测韩服钻石榜真实数据通过。2026-11-25

## T5 战绩视图
- 状态：✅
- 方案：文件=`src/components/SummonerView.tsx`；范围=M3（概览卡+对局列表+空态）；思路=A1 查询→null 走 EmptyState（引导排行榜），命中渲染概览卡+A2 首页 10 局，"加载更多"翻页；影响=T6/T7 的宿主。
- 步骤：
  1. PlayerOverview 概览卡。✅
  2. MatchList：胜绿败红条、时间倒序、加载更多。✅
  3. 空态与加载骨架接入。✅
- 涉及文件：src/components/SummonerView.tsx
- Review 记录：mock 模式查询/空态/加载更多全部正常。2026-11-25
- 返工记录（change R7/F8）：真实头像（profileicon）、等级、未定级段位、近期胜率"—"、常用英雄由近 10 局统计、错误态（含 BUG5 修复：对局加载失败展示错误）、未知总量分页（total=-1 + hasMore）。实测 Hide on bush#KR1 真实数据通过。2026-11-25

## T6 对局详情与雷达图
- 状态：✅
- 方案：文件=`src/components/MatchDetail.tsx`（含 KDA）、`src/components/RadarChart.tsx`；范围=M4/M5；思路=对局条目点击展开，左列双方 10 人行、右列选中玩家雷达图；RadarChart 纯 SVG（网格多边形+数据面+顶点命中圆+tooltip），六维归一化；影响=核心体验。
- 步骤：
  1. RadarChart 组件（六维：击杀/助攻/输出/承伤/经济/视野）。✅
  2. MatchDetail：蓝红两队 PlayerRow、选中态、点击行切雷达主体。✅
- 涉及文件：src/components/MatchDetail.tsx、src/components/RadarChart.tsx
- Review 记录：展开对局：蓝/红双方各 5 人行渲染正常（含选中态高亮）；雷达 SVG 结构完整（4 环网格+6 轴+数据面+顶点命中圆+tooltip）；截图存档 `.docs/evidence/radar-view.png`、`detail-expanded.png`。悬停 tooltip 经代码走查（onMouseEnter/Leave + 状态渲染）。2026-11-25

## T7 玩家穿透与分页
- 状态：✅
- 方案：文件=`src/components/DrilldownPanel.tsx`；范围=M6；思路=点击 PlayerRow → 设置穿透目标，面板展示其 A2 分页列表（每页 5 局，Pagination），条目可再展开（复用 MatchDetail），面板内点玩家仅替换穿透目标；面包屑「← 返回原对局」；影响=F4 闭环。
- 步骤：
  1. DrilldownPanel + Pagination 串联。✅
  2. 面包屑返回与目标替换逻辑。✅
- 涉及文件：src/components/DrilldownPanel.tsx
- Review 记录：点击红方「潮汐行者520」→ 面板展示其最近对局（白银），每页 5 局、分页 1/8、首页"上一页"禁用；点"下一页"翻至 2/8 验证通过；"← 返回原对局"关闭面板验证通过。2026-11-25

## T8 集成自检与交付验证
- 状态：✅
- 方案：文件=无新增（回归）；范围=T1~T7 全量；思路=tsc + build + SD-08 用例逐项浏览器实测；影响=交付质量门。
- 步骤：
  1. `tsc --noEmit`、`npm run build`。✅（TSC_OK；build 产物 gzip JS 53.76 kB）
  2. 按 SD-08 用例清单实测并记录。✅（详见 SD-08）
- 涉及文件：SD-08-TEST.md（用例结果回写）
- Review 记录：mock 模式 12 项用例全部通过；BUG1 已修复并验证。修复 KDA 后终态 `tsc` 与 `build` 重跑通过。2026-11-25

## T9 真实数据接入（change：R7/F8/D8/A5）
- 状态：✅
- 方案：文件=`src/services/RiotDataSource.ts`（新增）、`vite.config.ts`（dev+preview 双代理）、`.env.development`（密钥）、`src/constants.ts`（世界服务器路由 + Riot 段位）、`src/types.ts`（Region/Tier/可选字段）、`services/MockDataSource.ts`（数据源选择器）、`SummonerView/LeaderboardView/DrilldownPanel/TopBar/App`（适配）；范围=A5 能力矩阵内；思路=account-v1（名字#Tag→puuid）+ summoner-v4 by-puuid + match-v5（分页直取）+ league-v4 entries（钢铁~钻石）；apex 403 显式空态；Data Dragon zh_CN 英雄中文名；pMap 并发 5；15s 超时 + 一次重试；多级缓存；影响=默认数据源切真实，mock 降级保留。
- 步骤：
  1. 探测开发者密钥能力边界（curl 实测端点矩阵）。✅
  2. 代理与密钥注入、RiotDataSource、常量/类型/UI 适配。✅
  3. 真实数据全链路实测 + 缺陷修复（BUG3/4/5）。✅
- 涉及文件：见方案
- Review 记录：**Faker（Hide on bush#KR1）真实数据全链路通过**：等级 946、真实头像、常用英雄（诡术妖姬/正义巨像/机械公敌）、10 局真实排位 KDA/参团率、对局展开雷达（双方 10 人真实数据 + 中文英雄名）、穿透 Kingen（puuid 直连）5 条/页翻页 2/3、apex 受限空态、429 限流友好提示；韩服钻石榜真实 Top20。开发期修复 BUG3（fetch 无超时挂起→15s 超时+重试）、BUG4（穿透未用 puuid 直连）、BUG5（对局加载失败无提示）。终态 tsc + build 通过（gzip JS 54.56 kB）。2026-11-25
