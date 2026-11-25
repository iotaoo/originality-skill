# SD-00 CONTEXT（跨会话导航摘要，非事实来源）

> 本文件是**跨会话交接的唯一枢纽**：新会话通过 `resume` 读本文件接续，交接所需信息必须落在本文件，不依赖聊天记录。
> 本文件只做导航与状态摘要，事实以各正式文档为准。回写顺序：正式文档 → CHANGELOG → 本文件。

- 最后核对时间：2026-11-25
- 本次工作模式：已交付（change"真实数据接入"已完成：Riot 国际服 API + mock 降级）
- 当前阶段：已交付（v0.2.0，本地 dev/preview；线上托管 DEP2 ⏸ 待用户决定）
- 当前任务：无（T1~T9 全部 ✅）
- 整体状态：已交付
- 下一步：可选动作——`release v0.2.0` 版本定论 / `archive 2026Q4` 归档；需改功能走 `change <描述>`；新会话说 `resume` 接续

## 活跃条目索引
- 需求基准：SD-01-REQUIREMENT.md（R1~R6，已冻结）
- 产品范围：SD-02-PRODUCT.md（F1~F7，已冻结）
- 界面方案：SD-03-UI.md（P1~P7，已冻结）
- 技术栈：SD-04-TECH-SELECT.md（D1~D7，已冻结）
- 技术方案：SD-05-ARCHITECTURE.md（M1~M8 / A1~A4，已冻结）
- 任务表：SD-06-PLAN.md / SD-07-TASK.md（T1~T8 全部 ✅）
- 测试：SD-08-TEST.md（C1~C14 通过；BUG1/BUG2 已关闭）
- 部署：SD-09-DEPLOY.md（DEP1 已发布；DEP2 ⏸）
- 运维：SD-10-OPS.md（O1~O3；INC1 已关闭）
- 变更与版本：SD-CHANGELOG.md；archive/<期次>/
- 测试证据：.docs/evidence/（雷达图/详情展开/空态截图）

## 运行方式
- `cd code && npm install && npm run dev` 即可运行；`npm run build` + `npm run preview` 验证产物。
