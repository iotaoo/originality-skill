# 3D 园区演示大屏

## 启动

```bash
cd code
npm install
npm run dev
```

浏览器打开 Vite 输出的本地地址（默认 http://localhost:5173）。

## 技术栈

React 18 + Vite + TypeScript + Three.js + jotai（见 `.docs/SD-04-TECH-SELECT.md`）。

## 目录

- `src/scene/`：Three.js 场景层（引擎/建模/交互/巡航等，独立于 React）
- `src/hud/`：React HUD 层（标题栏/卡片/面板）
- `src/config/`：mock 园区配置（楼宇/指标/告警/巡航数据）
- `src/state/`：jotai atoms
