# SD-09 部署

> 纯前端 SPA（无后端），交付形态为静态构建产物。测试已放行（SD-08 无未关闭严重缺陷）。

## 环境清单
- 本地开发：`npm run dev`（Vite，端口默认 5173，实测用 5199）
- 本地预览（已验证）：`npm run build` → `npm run preview`（端口 5198，HTTP 200）
- 线上托管（可选）：任意静态托管（Nginx / GitHub Pages / OSS+CDN），产物为 `code/dist/`

## 发布流程
1. `cd code && npm run build`（含 `tsc --noEmit` 质量门）
2. 验证 `dist/` 产物：`npm run preview` 抽查首页与核心交互
3. 将 `dist/` 全量上传至静态托管，SPA 单入口无需服务端路由重写
4. 发布后冒烟：排行榜视图渲染 + 一次召唤师查询

## 发布记录
| 编号 | 版本 | 时间 | 环境 | 执行人 | 结果 |
|---|---|---|---|---|---|
| DEP1 | v0.1.0 | 2026-11-25 | 本地 preview（dist 产物验证 HTTP 200） | AI（全自动模式） | 已发布 |
| DEP2 | v0.1.0 | 待定 | 线上静态托管 | 用户决定 | 待发布（⏸ 本期不上线外网） |
| DEP3 | v0.2.0（change 真实数据） | 2026-11-25 | 本地 dev（Vite 代理 + Riot 密钥） | AI（全自动模式） | 已发布（真实数据模式实测通过） |

### 环境配置说明（v0.2.0 起必需）
- `code/.env.development` 配置 `VITE_RIOT_API_KEY`（Riot 开发者密钥，**24h 有效期，过期需到 Riot Developer Portal 重新生成并更新此文件**）。
- 密钥仅由 Vite 代理注入请求头，不进前端 bundle；未配置时应用自动降级 mock 数据源。
- 上线外网需托管侧具备等价反向代理（Nginx proxy + 请求头注入），纯静态托管不带代理时将运行在 mock 模式。

## 回滚方案
- 静态托管保留上一版本 `dist/` 副本；异常时将托管指回上一版本目录即可，分钟级完成。
- 本地环境无回滚需求（dev server 即源码态）。

## 待确认项
- 无（是否上线外网由用户后续决定，DEP2 预留 ⏸）。

**部署方案澄清完成，可以 confirm deploy。**
