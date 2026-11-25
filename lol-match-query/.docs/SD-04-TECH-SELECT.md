# SD-04 技术选型

> 输入：SD-01 约束（仅 React + Tailwind CSS、无后端、mock 数据源）、SD-02、SD-03。
> ADR 风格决策记录。语言（TypeScript）与构建工具（Vite）是 React 工程的必要配套，不属于新增 UI 技术栈，用户限定"只用 React + Tailwind"指 UI 框架与样式方案，已严格遵守。

## 选型总览
| 决策 | 类别 | 候选方案 | 结论 | 状态 |
|---|---|---|---|---|
| D1 | UI 框架 | React 18 / Vue 3 / 原生 JS | React 18 | ✅ |
| D2 | 样式方案 | Tailwind CSS 3 / CSS Modules / 组件库 | Tailwind CSS 3 | ✅ |
| D3 | 构建工具 | Vite 5 / webpack / CRA | Vite 5 | ✅ |
| D4 | 语言 | TypeScript / JavaScript | TypeScript | ✅ |
| D5 | 图表实现 | 自绘 SVG / recharts / echarts | 自绘 SVG | ✅ |
| D6 | 路由/状态管理 | 组件内 state / react-router / redux | 组件内 state（无路由库） | ✅ |
| D7 | 数据源 | mock seed / Riot 真实 API | mock seed + 接口抽象 | ✅ |

## 对比维度
- 成熟度：均为社区主流稳定版本。
- 熟悉度/成本：React + Tailwind 为用户指定组合，学习与维护成本最低。
- 生态：Vite 官方模板 `react-ts` 一键搭建；Tailwind 3 与 Vite 插件成熟。
- 约束匹配：SD-01 硬性约束"仅 React + Tailwind、雷达图自绘 SVG、不引第三方图表库、纯前端"。

## 决策记录（ADR）
### D1 UI 框架
- 候选：React 18、Vue 3、原生 JS。
- 结论：React 18（函数组件 + Hooks）。
- 理由：用户硬性要求；Hooks 状态模型适合本应用的中等复杂度交互。
- 放弃理由：Vue/原生违背用户约束。
- 风险与缓解：无。
- 对应约束：SD-01「技术栈仅 React + Tailwind」。

### D2 样式方案
- 候选：Tailwind CSS 3、CSS Modules、antd/MUI 组件库。
- 结论：Tailwind CSS 3。
- 理由：用户硬性要求；原子类与暗色主题定制（tailwind.config 扩展海克斯配色）契合 SD-03 视觉规范。
- 放弃理由：CSS Modules 粒度太碎；组件库自带样式体系与 Tailwind 冲突且违背约束。
- 风险与缓解：长类名串——用语义子组件拆分控制。
- 对应约束：SD-01 同上。

### D3 构建工具
- 候选：Vite 5、webpack、CRA。
- 结论：Vite 5（模板 `react-ts`）。
- 理由：零配置、秒级冷启动；CRA 已停止维护，webpack 配置成本高。
- 放弃理由：其余方案无收益。
- 风险与缓解：无。
- 对应约束：纯前端 SPA，开发即交付形态。

### D4 语言
- 候选：TypeScript、JavaScript。
- 结论：TypeScript。
- 理由：mock 数据模型（玩家/对局/榜单）结构复杂，类型约束降低返工；Vite 官方模板默认支持。
- 放弃理由：JS 无类型保障。
- 风险与缓解：无。
- 对应约束：不新增 UI 技术栈，属工程配套。

### D5 图表实现
- 候选：自绘 SVG、recharts、echarts。
- 结论：自绘 SVG 雷达图组件 `RadarChart`。
- 理由：SD-01 硬性约束；雷达图几何简单（6 轴多边形），自绘 200 行内可控且无依赖。
- 放弃理由：图表库违背约束且体积大。
- 风险与缓解：悬停命中计算——顶点加透明命中圆。
- 对应约束：SD-01「雷达图自绘 SVG，不引入第三方图表库」。

### D6 路由/状态管理
- 候选：组件内 state、react-router、redux toolkit。
- 结论：组件内 state（`App` 持有视图态：视图切换、当前玩家、穿透目标）。
- 理由：仅两视图 + 面板切换，无 URL 深链需求；保持依赖最小，贴合用户"只用两个技术栈"的意图。
- 放弃理由：路由/状态库为额外依赖，收益低。
- 风险与缓解：状态提升集中在 `App`，逻辑拆自定义 Hook 防臃肿。
- 对应约束：SD-01 约束精神（最小技术栈）。

### D7 数据源
- 候选：mock seed、Riot 真实 API。
- 结论：mock seed（确定性伪随机 + 模拟延迟），以 `DataSource` 接口抽象（`searchSummoner / getRecentMatches / getMatchDetail / getLeaderboard`）。
- 理由：SD-01 非目标明确本期不接真实 API；mock 保证离线可运行、数据可复现。
- 放弃理由：真实 API 需密钥与外网访问，本期不可行；接口抽象保留 `change` 升级路径。
- 风险与缓解：数据失真——seed 规则贴近真实分布（KDA、参团率、段位 LP 区间）。
- 对应约束：SD-01 约束与假设。

## 待确认项
- 无。

**技术选型澄清完成，可以 confirm tech。**

## 选型变更（change 2026-11-25，R7 → D8）
### D8 真实数据接入
- 候选：浏览器直连 Riot API / Vite dev+preview 代理 / 后端中转服务。
- 结论：Vite `server.proxy` + `preview.proxy`（`/riot/<route>` → `https://<route>.api.riotgames.com`），密钥经 `VITE_RIOT_API_KEY` 环境变量注入代理请求头，不进前端 bundle。
- 理由：Riot API 不允许浏览器跨域（无 CORS 头），必须经服务端代理；Vite 代理零成本覆盖 dev 与 preview；不新增后端（D 系列最小技术栈原则）。
- 放弃理由：浏览器直连必然 CORS 失败；后端中转超出本期纯前端约束。
- 风险与缓解：开发者密钥 24h 过期 → 密钥缺失/失效时自动降级 mock 数据源；速率限制 20 req/s / 100 per 2min → 客户端并发限制（pMap=5）+ 缓存。
- 对应约束：R7、SD-01 约束（纯前端）。
